import { ForbiddenException } from '@nestjs/common';
import { UserController } from './user.controller';

describe('UserController', () => {
  it('rejects an update for a different user', async () => {
    const userService = { updateUser: jest.fn() };
    const controller = new UserController(userService as any);

    await expect(
      controller.updateUser('other-user', { username: 'ada' }, { user: { id: 'me' } })
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(userService.updateUser).not.toHaveBeenCalled();
  });
});
