import { Body, Controller, Get, Param, Put, Req, UseGuards } from '@nestjs/common';
import { Query } from '@nestjs/common/decorators';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { assertSelf } from 'src/auth/assert-self';
import { ChangePasswordDto } from './dto/change-password.dto';
import { RelationDto } from './dto/relation.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserService } from './user.service';

@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  @Get(':id')
  async getUser(@Param('id') id: string) {
    const user = await this.userService.findById(id);
    return { user };
  }

  @UseGuards(JwtAuthGuard)
  @Get('')
  async getUsersBySearch(@Query('search') search: string) {
    const users = await this.userService.findBySearch(search);
    return { users };
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateUser(@Param('id') id: string, @Body() body: UpdateUserDto, @Req() req) {
    assertSelf(req.user.id, id);
    return this.userService.updateUser(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/password')
  async changePassword(@Param('id') id: string, @Body() body: ChangePasswordDto, @Req() req) {
    assertSelf(req.user.id, id);
    return this.userService.changePassword(id, body.currentPassword, body.newPassword);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/request')
  async getRequest(@Param('id') id: string, @Req() req) {
    assertSelf(req.user.id, id);
    return this.userService.getRequests({ id });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/request')
  async setRequest(@Param('id') id: string, @Body() body: RelationDto, @Req() req) {
    assertSelf(req.user.id, id);
    return this.userService.setRequest({ id, ...body });
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/friend')
  async getFriends(@Param('id') id: string) {
    return this.userService.getFriends({ id });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/friend')
  async setFriend(@Param('id') id: string, @Body() body: RelationDto, @Req() req) {
    assertSelf(req.user.id, id);
    return this.userService.setFriend({ id, ...body });
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/block')
  async getBlocked(@Param('id') id: string, @Req() req) {
    assertSelf(req.user.id, id);
    return this.userService.getBlocked({ id });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/block')
  async setBlocked(@Param('id') id: string, @Body() body: RelationDto, @Req() req) {
    assertSelf(req.user.id, id);
    return this.userService.setBlocked({ id, ...body });
  }
}
