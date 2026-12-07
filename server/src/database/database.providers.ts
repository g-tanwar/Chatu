import { ConfigService } from '@nestjs/config';
import { Sequelize } from 'sequelize-typescript';
import { Channel } from 'src/channel/channel.entity';
import { Message } from 'src/message/message.entity';
import { User } from 'src/user/user.entity';

function setting(config: ConfigService, key: string) {
  let value = (config.get<string>(key) ?? '').trim();
  const prefix = `${key}=`;
  if (value.startsWith(prefix)) value = value.slice(prefix.length).trim();
  return value;
}

export const databaseProviders = [
  {
    provide: 'SEQUELIZE',
    inject: [ConfigService],
    useFactory: async (config: ConfigService) => {
      const host = setting(config, 'DB_HOST');
      const port = setting(config, 'DB_PORT');
      const username = setting(config, 'DB_USER');
      const password = setting(config, 'DB_PASSWORD');
      const database = setting(config, 'DB_NAME');
      const missing = [
        ['DB_HOST', host],
        ['DB_PORT', port],
        ['DB_USER', username],
        ['DB_PASSWORD', password],
        ['DB_NAME', database]
      ].filter(([, value]) => !value).map(([key]) => key);

      if (missing.length) {
        throw new Error(`Missing database environment: ${missing.join(', ')}`);
      }

      const sslFlag = setting(config, 'DB_SSL').toLowerCase();
      const ssl = host.includes('.render.com') || ['true', '1', 'yes'].includes(sslFlag);
      console.log(`Connecting to Postgres at ${host}:${port} (ssl=${ssl})`);

      const sequelize = new Sequelize({
        dialect: 'postgres',
        host,
        port: Number(port),
        username,
        password,
        database,
        dialectOptions: ssl
          ? {
              ssl: {
                rejectUnauthorized: false
              }
            }
          : undefined,
        logging: false
      });

      sequelize.addModels([User, Message, Channel]);
      if (setting(config, 'DB_SYNC').toLowerCase() === 'true') {
        await sequelize.sync();
      } else {
        await sequelize.authenticate();
      }
      return sequelize;
    }
  }
];
