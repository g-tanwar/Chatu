import { ForbiddenException } from '@nestjs/common';

export function assertSelf(callerId: string, targetId: string) {
  if (!callerId || callerId !== targetId) {
    throw new ForbiddenException('You can only change your own account.');
  }
}
