import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { allowClientOrigin } from 'src/cors';
import { MessageService } from 'src/message/message.service';
import { ChannelService } from './channel.service';

@WebSocketGateway({
  cors: {
    origin: allowClientOrigin,
    credentials: true
  }
})
export class ChannelGateway implements OnGatewayConnection {
  private readonly logger = new Logger(ChannelGateway.name);

  constructor(
    private messageService: MessageService,
    private channelService: ChannelService,
    private jwtService: JwtService
  ) {}

  @WebSocketServer()
  server: Server;

  async handleConnection(client: Socket) {
    try {
      const header = client.handshake.headers?.authorization;
      const raw = client.handshake.auth?.token || header;
      const token = typeof raw === 'string' ? raw.replace(/^Bearer\s+/i, '') : '';
      if (!token) {
        client.disconnect();
        return;
      }
      const payload = await this.jwtService.verifyAsync(token);
      client.data.user = {
        id: payload.id,
        username: payload.username,
        image: payload.image
      };
    } catch {
      this.logger.warn('Socket authentication failed');
      client.disconnect();
    }
  }

  @SubscribeMessage('join')
  async handleJoin(@ConnectedSocket() client: Socket, @MessageBody() channelId: string) {
    const user = await this.authorizedMember(client, channelId);
    if (!user) return;
    client.join(channelId);
  }

  @SubscribeMessage('chat')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { text?: string; images?: string[] | null; channelId?: string; userId?: string }
  ) {
    const user = await this.authorizedMember(client, body?.channelId);
    if (!user || !body?.channelId) return;

    const created = await this.messageService.addMessage({
      text: body.text,
      images: body.images ?? [],
      channelId: body.channelId,
      userId: user.id
    });
    if (!created.record) return;

    client.join(body.channelId);
    const payload = {
      id: created.record.id,
      text: created.record.text,
      images: created.record.images,
      channelId: created.record.channelId,
      userId: user.id,
      createdAt: created.record.createdAt,
      user: {
        id: user.id,
        username: user.username,
        image: user.image
      }
    };
    this.server.to(body.channelId).emit('chat', payload);
  }

  @SubscribeMessage('typing')
  async handleTyping(@ConnectedSocket() client: Socket, @MessageBody() channelId: string) {
    await this.emitPresence(client, channelId, 'typing');
  }

  @SubscribeMessage('stopTyping')
  async handleStopTyping(@ConnectedSocket() client: Socket, @MessageBody() channelId: string) {
    await this.emitPresence(client, channelId, 'stopTyping');
  }

  private async emitPresence(client: Socket, channelId: string, event: 'typing' | 'stopTyping') {
    const user = await this.authorizedMember(client, channelId);
    if (!user) return;
    client.join(channelId);
    client.to(channelId).emit(event, {
      channelId,
      userId: user.id,
      username: user.username
    });
  }

  private async authorizedMember(client: Socket, channelId?: string) {
    const user = client.data.user;
    if (!user?.id || !channelId) return null;
    const allowed = await this.channelService.isParticipant(channelId, user.id);
    if (!allowed) return null;
    return user;
  }
}
