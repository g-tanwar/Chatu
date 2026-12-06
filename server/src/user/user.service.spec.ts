jest.mock('./user.entity', () => ({
  User: {
    findAll: jest.fn()
  }
}));

import { UserService } from './user.service';
import { User } from './user.entity';

describe('UserService.findBySearch', () => {
  it('excludes the password column', async () => {
    (User.findAll as jest.Mock).mockResolvedValue([{ id: '1', username: 'ada' }]);
    const service = new UserService();

    const users = await service.findBySearch('ada');
    const query = (User.findAll as jest.Mock).mock.calls[0][0];

    expect(query.attributes).toEqual({ exclude: ['password'] });
    expect(users[0].password).toBeUndefined();
  });
});
