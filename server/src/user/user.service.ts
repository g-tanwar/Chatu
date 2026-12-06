import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Op } from 'sequelize';
import * as bcrypt from 'bcryptjs';
import { appendUuid, removeUuid } from 'src/utils/array-column';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';

const publicAttributes = { exclude: ['password'] };

@Injectable()
export class UserService {
  async findByEmail(email: string): Promise<User | null> {
    return User.scope('withPassword').findOne({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return User.findByPk(id, { attributes: publicAttributes });
  }

  async findBySearch(search: string): Promise<User[]> {
    return User.findAll({
      where: { username: { [Op.iLike]: `%${search ?? ''}%` } },
      attributes: publicAttributes
    });
  }

  async createUser({ email, username, password }: CreateUserDto): Promise<User> {
    return User.create({
      email,
      username,
      password,
      friends: [],
      blocked: [],
      requests: []
    });
  }

  async updateUser(id: string, fields: UpdateUserDto) {
    try {
      await User.update(fields, { where: { id } });
      return {
        statusCode: '200',
        message: 'User updated successfully.'
      };
    } catch {
      return {
        statusCode: '409',
        message: 'This username is already in use.'
      };
    }
  }

  async changePassword(id: string, currentPassword: string, newPassword: string) {
    const user = await User.scope('withPassword').findByPk(id);
    if (!user) throw new NotFoundException('User not found.');

    const same = await bcrypt.compare(currentPassword, user.getDataValue('password'));
    if (!same) throw new UnauthorizedException('Current password is wrong.');

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(newPassword, salt);
    await User.update({ password: hashed }, { where: { id } });

    return {
      statusCode: '200',
      message: 'Password updated successfully.'
    };
  }

  private async usersByIds(ids: string[] | null | undefined) {
    const clean = (ids ?? []).filter(Boolean);
    if (!clean.length) return [];

    const users = await User.findAll({
      where: { id: { [Op.in]: clean } },
      attributes: publicAttributes
    });
    const byId = new Map(users.map((user) => [user.id, user]));
    return clean.map((id) => byId.get(id)).filter((user): user is User => !!user);
  }

  async getFriends({ id }) {
    const user = await User.findByPk(id);
    if (!user) {
      return { statusCode: '404', message: 'Friends not found.' };
    }

    return {
      statusCode: '200',
      friends: await this.usersByIds(user.friends)
    };
  }

  async setFriend({ id, otherId, status }) {
    const firstUser = await this.findById(id);
    const secondUser = await this.findById(otherId);

    if (!firstUser || !secondUser) throw new NotFoundException('User not found.');

    if (
      (firstUser.blocked ?? []).includes(otherId) ||
      (secondUser.blocked ?? []).includes(id)
    ) {
      return {
        statusCode: '406',
        message: 'You cannot do this. You are blocked.'
      };
    }

    if (status && (firstUser.friends ?? []).includes(otherId)) {
      return {
        statusCode: '409',
        message: 'You are already friend.'
      };
    }

    if (status) {
      await this.setRequest({ id: otherId, otherId: id, status: false });
      await User.sequelize.transaction(async (transaction) => {
        await User.update(
          { friends: appendUuid('friends', otherId) },
          { where: { id }, transaction }
        );
        await User.update(
          { friends: appendUuid('friends', id) },
          { where: { id: otherId }, transaction }
        );
      });
    } else {
      await User.sequelize.transaction(async (transaction) => {
        await User.update(
          { friends: removeUuid('friends', otherId) },
          { where: { id }, transaction }
        );
        await User.update(
          { friends: removeUuid('friends', id) },
          { where: { id: otherId }, transaction }
        );
      });
    }

    return {
      statusCode: '200',
      message: 'User updated successfully.'
    };
  }

  async getRequests({ id }) {
    const user = await User.findByPk(id);
    if (!user) {
      return { statusCode: '404', message: 'Requests not found.' };
    }

    return {
      statusCode: '200',
      requests: await this.usersByIds(user.requests)
    };
  }

  async setRequest({ id, otherId, status }) {
    const firstUser = await this.findById(id);
    const secondUser = await this.findById(otherId);

    if (!firstUser || !secondUser) throw new NotFoundException('User not found.');

    if (
      (firstUser.blocked ?? []).includes(otherId) ||
      (secondUser.blocked ?? []).includes(id)
    ) {
      return {
        statusCode: '406',
        message: 'You cannot do this. You are blocked.'
      };
    }

    if (status && (secondUser.friends ?? []).includes(id)) {
      return {
        statusCode: '406',
        message: 'You are already friends.'
      };
    }
    if (status && (secondUser.requests ?? []).includes(id)) {
      return {
        statusCode: '409',
        message: 'You already sent a request to this user.'
      };
    }

    if (status) {
      await User.update(
        { requests: appendUuid('requests', id) },
        { where: { id: otherId } }
      );
    } else {
      await User.update(
        { requests: removeUuid('requests', id) },
        { where: { id: otherId } }
      );
    }

    return {
      statusCode: '200',
      message: 'User updated successfully.'
    };
  }

  async getBlocked({ id }) {
    const user = await User.findByPk(id);
    if (!user) {
      return { statusCode: '404', message: 'Blocked not found.' };
    }

    return {
      statusCode: '200',
      blocked: await this.usersByIds(user.blocked)
    };
  }

  async setBlocked({ id, otherId, status }) {
    const firstUser = await this.findById(id);
    const secondUser = await this.findById(otherId);

    if (!firstUser || !secondUser) throw new NotFoundException('User not found.');

    if (status && (firstUser.blocked ?? []).includes(otherId)) {
      return {
        statusCode: '409',
        message: 'This user has already been blocked.'
      };
    }

    if (status) {
      await this.setFriend({ id, otherId, status: false });
      await this.setRequest({ id, otherId, status: false });
      await User.update(
        { blocked: appendUuid('blocked', otherId) },
        { where: { id } }
      );
    } else {
      await User.update(
        { blocked: removeUuid('blocked', otherId) },
        { where: { id } }
      );
    }

    return {
      statusCode: '200',
      message: 'User updated successfully.'
    };
  }
}
