import { ChannelGateway } from './channel.gateway';

describe('ChannelGateway', () => {
  const messageService = { addMessage: jest.fn() };
  const channelService = { isParticipant: jest.fn() };
  const jwtService = { verifyAsync: jest.fn() };
  const roomEmit = jest.fn();
  const serverEmit = jest.fn();
  const to = jest.fn(() => ({ emit: roomEmit }));
  const gateway = new ChannelGateway(
    messageService as any,
    channelService as any,
    jwtService as any
  );
  const client = {
    data: { user: { id: 'user-1', username: 'ada', image: 'img' } },
    join: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    gateway.server = { to, emit: serverEmit } as any;
  });

  it('sends a chat event only to that channel room and ignores a body user id', async () => {
    channelService.isParticipant.mockResolvedValue(true);
    messageService.addMessage.mockResolvedValue({
      record: {
        id: 'message-1',
        text: 'hi',
        images: [],
        channelId: 'channel-1',
        userId: 'user-1',
        createdAt: new Date()
      }
    });

    await gateway.handleMessage(client as any, {
      text: 'hi',
      channelId: 'channel-1',
      userId: 'someone-else'
    });

    expect(messageService.addMessage).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-1', channelId: 'channel-1' })
    );
    expect(to).toHaveBeenCalledWith('channel-1');
    expect(roomEmit).toHaveBeenCalledWith(
      'chat',
      expect.objectContaining({ channelId: 'channel-1', userId: 'user-1' })
    );
    expect(serverEmit).not.toHaveBeenCalled();
  });

  it('does not emit a message into a channel the socket user is not in', async () => {
    channelService.isParticipant.mockResolvedValue(false);

    await gateway.handleMessage(client as any, {
      text: 'secret',
      channelId: 'channel-2',
      userId: 'user-1'
    });

    expect(messageService.addMessage).not.toHaveBeenCalled();
    expect(to).not.toHaveBeenCalled();
    expect(serverEmit).not.toHaveBeenCalled();
  });
});
