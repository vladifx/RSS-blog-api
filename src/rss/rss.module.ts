import { Module } from '@nestjs/common';
import { RssCronService } from './rss.cron.service';
import { RssFetcherService } from './rss.fetcher.service';
import { IngestModule } from "../ingest/ingest.module";
import { RssSourceRepository } from "./rss.repository";
import { SequelizeModule } from "@nestjs/sequelize";
import { RssCursorSource } from "./rss.cursor.model";
import { ProcessingModule } from "../processing/processing.module";

@Module({
  imports: [
    SequelizeModule.forFeature([RssCursorSource]),
    IngestModule,
    ProcessingModule,
  ],
  providers: [RssCronService, RssFetcherService, RssSourceRepository],
  exports: [RssCronService, RssSourceRepository]
})
export class RssModule {}
