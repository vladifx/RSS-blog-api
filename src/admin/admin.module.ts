import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminConsole } from './admin.console';
import { ArticlesModule } from "../articles/articles.module";
import { RssModule } from "../rss/rss.module";
import { IngestModule } from "../ingest/ingest.module";

@Module({
  imports: [
    ArticlesModule,
    RssModule,
    IngestModule,
  ],
  controllers: [AdminController],
  providers: [AdminConsole],
})
export class AdminModule {}
