import { Module } from '@nestjs/common';
import { KafkaModule } from "../kafka/kafka.module";
import { IngestService } from "./ingest.service";
import { ArticlesModule } from "../articles/articles.module";

@Module({
  imports: [ArticlesModule, KafkaModule],
  providers: [IngestService],
  exports: [IngestService],
})
export class IngestModule {}
