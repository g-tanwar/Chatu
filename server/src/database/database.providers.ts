import { ConfigService } from '@nestjs/config';
import { Sequelize } from 'sequelize-typescript';
import { Channel } from 'src/channel/channel.entity';
import { Message } from 'src/message/message.entity';
import { User } from 'src/user/user.entity';

export const databaseProviders = [
  {
    provide: 'SEQUELIZE',
    inject: [ConfigService],
    useFactory: async (config: ConfigService) => {
      const required = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'] as const;
      const missing = required.filter((key) => !config.get<string>(key));
      if (missing.length) {
        throw new Error(`Missing database environment: ${missing.join(', ')}`);
      }

      const ssl = config.get<string>('DB_SSL') === 'true';
      const sequelize = new Sequelize({
        dialect: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        dialectOptions: ssl
          ? {
              ssl: {
                require: true,
                rejectUnauthorized: false
              }
            }
          : undefined,
        logging: false
      });

      sequelize.addModels([User, Message, Channel]);
      if (config.get<string>('DB_SYNC') === 'true') {
        await sequelize.sync();
      }
      return sequelize;
    }
  }
];
