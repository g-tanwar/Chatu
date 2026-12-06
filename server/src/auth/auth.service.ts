import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService, private readonly jwtService: JwtService) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userService.findByEmail(email);
    if (!user) throw new NotFoundException();

    const same = await bcrypt.compare(password, user.getDataValue('password'));
    if (!same) return null;
    return user;
  }

  async login(user: { dataValues?: { id: string; username: string; image: string }; id?: string; username?: string; image?: string }) {
    const values = user.dataValues ?? user;
    const payload = {
      id: values.id,
      username: values.username,
      image: values.image
    };
    return {
      statusCode: '200',
      access_token: this.jwtService.sign(payload)
    };
  }

  async register(userDoc: CreateUserDto): Promise<any> {
    const user = await this.userService.findByEmail(userDoc.email);
    if (user) throw new ConflictException('User already exists.');

    await this.userService.createUser(userDoc);
    return {
      statusCode: '201',
      message: 'User created successfully.'
    };
  }
}
