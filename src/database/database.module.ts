import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Article } from '../articles/article.model';
import { ConfigService } from "@nestjs/config";
import { RssCursorSource } from "../rss/rss.cursor.model";

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',

        host: config.get<string>('POSTGRES_HOST'),
        port: config.get<number>('POSTGRES_PORT'),
        username: config.get<string>('POSTGRES_USER'),
        password: config.get<string>('POSTGRES_PASSWORD'),
        database: config.get<string>('POSTGRES_DB'),

        models: [Article, RssCursorSource],
        autoLoadModels: true,
        synchronize: true,
        sync: {
          alter: true,
        },
        logging: false
      }),
    }),
  ],
})
export class DatabaseModule {}