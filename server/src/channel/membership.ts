import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Channel } from './channel.entity';

export async function findChannel(channelId: string) {
  const channel = await Channel.findByPk(channelId);
  if (!channel) throw new NotFoundException('Channel not found.');
  return channel;
}

export async function userIsParticipant(channelId: string, userId: string) {
  const channel = await Channel.findByPk(channelId);
  if (!channel) return false;
  return (channel.participants ?? []).includes(userId);
}

export async function requireParticipant(channelId: string, userId: string) {
  const channel = await findChannel(channelId);
  if (!(channel.participants ?? []).includes(userId)) {
    throw new ForbiddenException('You are not a participant.');
  }
  return channel;
}

export async function requireAdmin(channelId: string, userId: string) {
  const channel = await requireParticipant(channelId, userId);
  if (!(channel.admins ?? []).includes(userId)) {
    throw new ForbiddenException('Only an admin can do this.');
  }
  return channel;
}
