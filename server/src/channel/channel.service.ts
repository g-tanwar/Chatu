import { ForbiddenException, Injectable } from '@nestjs/common';
import { Op } from 'sequelize';
import { Message } from 'src/message/message.entity';
import { User } from 'src/user/user.entity';
import { Channel } from './channel.entity';
import { ChannelDto } from './dto/create-channel-dto';
import { requireAdmin } from './membership';

const publicUser = { exclude: ['password'] };

@Injectable()
export class ChannelService {
  async isParticipant(channelId: string, userId: string) {
    const channel = await Channel.findByPk(channelId);
    if (!channel) return false;
    return (channel.participants ?? []).includes(userId);
  }

  async getChannel(id: string) {
    const channel = await Channel.findByPk(id);
    if (!channel) {
      return {
        statusCode: '404',
        message: 'Channel not found.'
      };
    }

    const ids = channel.participants ?? [];
    const users = ids.length
      ? await User.findAll({
          where: { id: { [Op.in]: ids } },
          attributes: publicUser
        })
      : [];
    const byId = new Map(users.map((user) => [user.id, user]));
    const plain = channel.get({ plain: true });
    plain.participants = ids.map((userId) => byId.get(userId)).filter(Boolean);
    return plain;
  }

  async getChannelsByUser(userId: string) {
    const channels = await Channel.findAll({
      where: {
        participants: {
          [Op.contains]: [userId]
        }
      },
      order: [['updatedAt', 'DESC']],
      attributes: { exclude: ['messages', 'createdAt'] }
    });

    return {
      lastMessages: await this.lastMessagesFor(channels),
      channels
    };
  }

  private async lastMessagesFor(channels: Channel[]) {
    if (!channels.length) return [];

    const ids = channels.map((channel) => channel.id);
    const table = Message.getTableName();
    const tableName = typeof table === 'string' ? table : table.tableName;
    const rows = (await Message.sequelize.query(
      `SELECT DISTINCT ON ("channelId") *
       FROM "${tableName}"
       WHERE "channelId" IN (:ids)
       ORDER BY "channelId", "createdAt" DESC`,
      {
        replacements: { ids },
        model: Message,
        mapToModel: true
      }
    )) as Message[];

    const byChannel = new Map(rows.map((row) => [row.channelId, row]));
    return channels.map((channel) => byChannel.get(channel.id) ?? null);
  }

  async createChannel(userId: string, { participants, admins, image, name, description }: ChannelDto) {
    if (!(participants ?? []).includes(userId)) {
      throw new ForbiddenException('You must be a participant.');
    }

    try {
      const channel = await Channel.create({
        participants,
        admins: Array.from(new Set([...(admins ?? []), userId])),
        image,
        name,
        description,
        messages: []
      });
      return {
        statusCode: '201',
        message: 'Channel created successfully.',
        channel
      };
    } catch (error) {
      return {
        statusCode: '400',
        message: error?.message || 'Channel could not be created.'
      };
    }
  }

  async updateChannel(userId: string, id: string, channel: Partial<ChannelDto>) {
    await requireAdmin(id, userId);
    const fields: Record<string, unknown> = {};
    for (const key of ['name', 'description', 'image', 'participants', 'admins'] as const) {
      if (channel[key] !== undefined) fields[key] = channel[key];
    }

    const [count] = await Channel.update(fields, { where: { id } });
    if (!count) {
      return {
        statusCode: '404',
        message: 'Channel not found.'
      };
    }
    return {
      statusCode: '200',
      message: 'Channel updated successfully.'
    };
  }

  async deleteChannel(userId: string, id: string) {
    await requireAdmin(id, userId);
    await Channel.sequelize.transaction(async (transaction) => {
      await Message.destroy({ where: { channelId: id }, transaction });
      await Channel.destroy({ where: { id }, transaction });
    });
    return {
      statusCode: '200',
      message: 'Channel deleted successfully.'
    };
  }
}
