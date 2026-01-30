import { Injectable, Logger } from "@nestjs/common";
import { KafkaProducer } from "../kafka/kafka.producer";
import crypto from "crypto";
import { IngestJob } from "../kafka/kafka.interfaces";
import { ArticleRepository } from "../articles/article.repository";
import { IngestInput } from "./ingest.interfaces";

@Injectable()
export class IngestService {
    private readonly logger = new Logger(IngestService.name);

  constructor(
    private readonly kafkaProducer: KafkaProducer,
    private readonly articleRepository: ArticleRepository,
  ) {}

  async ingest(input: IngestInput) {
    const existing = await this.articleRepository.findBySourceUrl(
      input.source,
      input.sourceUrl,
    );

    if (existing) {
      this.logger.log(`[SKIP] already exists ${existing.id}`);
      return { status: "SKIPPED", reason: "ALREADY_EXISTS" };
    }

    const id = crypto.randomUUID();

    const article = await this.articleRepository.createDraft(id, {
      source: input.source,
      sourceUrl: input.sourceUrl,
    });

    const job: IngestJob = {
      id: article.id,
      source: article.source,
      sourceUrl: article.sourceUrl,
    };

    this.kafkaProducer.emitIngest(job);

    this.logger.log(`[INGEST EMIT] ${article.id}`);

    return article;
  }
}