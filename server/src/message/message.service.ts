import { ForbiddenException, Injectable } from '@nestjs/common';
import { Channel } from 'src/channel/channel.entity';
import { User } from 'src/user/user.entity';
import { appendUuid, removeUuid } from 'src/utils/array-column';
import { requireParticipant, userIsParticipant } from 'src/channel/membership';
import { CreateMessageDto } from './dto/create-message-dto';
import { UpdateMessageDto } from './dto/update-message-dto';
import { Message } from './message.entity';

@Injectable()
export class MessageService {
  async getMessage(id: string, userId: string) {
    const message = await Message.findByPk(id);
    if (!message) {
      return {
        statusCode: '404',
        message: 'Message not found.'
      };
    }
    if (!(await userIsParticipant(message.channelId, userId))) {
      throw new ForbiddenException('You are not a participant.');
    }
    return message;
  }

  async getMessagesByChannel(id: string, userId: string) {
    await requireParticipant(id, userId);
    return Message.findAll({
      where: { channelId: id },
      order: [['createdAt', 'ASC']],
      include: User
    });
  }

  async addMessage({ text, images, channelId, userId }: CreateMessageDto) {
    try {
      const record = await Message.sequelize.transaction(async (transaction) => {
        const message = await Message.create(
          { text, images: images ?? [], channelId, userId },
          { transaction }
        );
        await Channel.update(
          { messages: appendUuid('messages', message.id) },
          { where: { id: message.channelId }, transaction }
        );
        return message;
      });

      return {
        statusCode: '201',
        message: 'Message created successfully.',
        record
      };
    } catch {
      return {
        statusCode: '400',
        message: 'Message could not be created.'
      };
    }
  }

  async updateMessage(id: string, userId: string, message: UpdateMessageDto) {
    const existing = await Message.findByPk(id);
    if (!existing) {
      return {
        statusCode: '404',
        message: 'Message not found.'
      };
    }
    if (existing.userId !== userId) {
      throw new ForbiddenException('You can only edit your own messages.');
    }
    await requireParticipant(existing.channelId, userId);

    const fields: Record<string, unknown> = {};
    if (message.text !== undefined) fields.text = message.text;
    if (message.images !== undefined) fields.images = message.images;
    await Message.update(fields, { where: { id } });

    return {
      statusCode: '200',
      message: 'Message updated successfully.'
    };
  }

  async deleteMessage(id: string, userId: string) {
    const existing = await Message.findByPk(id);
    if (!existing) {
      return {
        statusCode: '404',
        message: 'Message not found.'
      };
    }
    if (existing.userId !== userId) {
      throw new ForbiddenException('You can only delete your own messages.');
    }
    await requireParticipant(existing.channelId, userId);

    await Message.sequelize.transaction(async (transaction) => {
      await Message.destroy({ where: { id }, transaction });
      await Channel.update(
        { messages: removeUuid('messages', id) },
        { where: { id: existing.channelId }, transaction }
      );
    });

    return {
      statusCode: '200',
      message: 'Message deleted successfully.'
    };
  }
}
