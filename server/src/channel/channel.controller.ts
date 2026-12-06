import { Body, Controller, Delete, ForbiddenException, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ChannelService } from './channel.service';
import { ChannelDto } from './dto/create-channel-dto';

@Controller('channels')
export class ChannelController {
  constructor(private channelService: ChannelService) {}

  @UseGuards(JwtAuthGuard)
  @Get('user/:userId')
  async getChannelByUserId(@Param('userId') userId: string, @Req() req) {
    if (req.user.id !== userId) {
      throw new ForbiddenException('You can only list your own channels.');
    }
    return this.channelService.getChannelsByUser(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getChannel(@Param('id') id: string, @Req() req) {
    const allowed = await this.channelService.isParticipant(id, req.user.id);
    if (!allowed) {
      throw new ForbiddenException('You are not a participant.');
    }
    return this.channelService.getChannel(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('')
  async createChannel(@Body() body: ChannelDto, @Req() req) {
    return this.channelService.createChannel(req.user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateChannel(@Param('id') id: string, @Body() body: ChannelDto, @Req() req) {
    return this.channelService.updateChannel(req.user.id, id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteChannel(@Param('id') id: string, @Req() req) {
    return this.channelService.deleteChannel(req.user.id, id);
  }
}
