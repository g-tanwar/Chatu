import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { requireParticipant } from 'src/channel/membership';
import { CreateMessageDto } from './dto/create-message-dto';
import { UpdateMessageDto } from './dto/update-message-dto';
import { MessageService } from './message.service';

@Controller('messages')
export class MessageController {
  constructor(private messageService: MessageService) {}

  @UseGuards(JwtAuthGuard)
  @Get('channel/:id')
  async getMessagesByChannel(@Param('id') id: string, @Req() req) {
    return this.messageService.getMessagesByChannel(id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getMessage(@Param('id') id: string, @Req() req) {
    return this.messageService.getMessage(id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('')
  async createMessage(@Body() body: CreateMessageDto, @Req() req) {
    await requireParticipant(body.channelId, req.user.id);
    return this.messageService.addMessage({
      text: body.text,
      images: body.images,
      channelId: body.channelId,
      userId: req.user.id
    });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateMessage(@Param('id') id: string, @Body() body: UpdateMessageDto, @Req() req) {
    return this.messageService.updateMessage(id, req.user.id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteMessage(@Param('id') id: string, @Req() req) {
    return this.messageService.deleteMessage(id, req.user.id);
  }
}
