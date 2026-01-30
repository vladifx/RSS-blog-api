import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { ConfigModule } from "@nestjs/config";
import { ArticlesModule } from './articles/articles.module';
import { DatabaseModule } from "./database/database.module";
import { KafkaModule } from './kafka/kafka.module';
import { RssModule } from './rss/rss.module';
import { ScheduleModule } from "@nestjs/schedule";
import { IngestService } from './ingest/ingest.service';
import { IngestModule } from './ingest/ingest.module';
import { ProcessingModule } from './processing/processing.module';
import { AdminModule } from './admin/admin.module';
import { APP_GUARD } from "@nestjs/core";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.${process.env.NODE_ENV}.env`,
    }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 60,
    }]),
    ScheduleModule.forRoot(),
    DatabaseModule,
    ArticlesModule,
    IngestModule,
    KafkaModule,
    RssModule,
    ProcessingModule,
    AdminModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    IngestService,
  ],
})
export class AppModule {}
