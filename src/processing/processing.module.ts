import { Module } from '@nestjs/common';
import { ArticlesModule } from '../articles/articles.module';
import { ProcessingManager } from './processing.manager';
import { GenericFetcher } from './fetchers/generic.fetcher';
import { SourceResolver } from "./source.resolver";
import { DedupManager } from "./dedup/dedup.manager";
import { AiManager } from "./ai/ai.manager";

@Module({
  imports: [
    ArticlesModule,
  ],
  providers: [
    ProcessingManager,
    SourceResolver,
    GenericFetcher,
    DedupManager,
    AiManager,
  ],
  exports: [
    ProcessingManager,
    DedupManager,
  ],
})
export class ProcessingModule {}