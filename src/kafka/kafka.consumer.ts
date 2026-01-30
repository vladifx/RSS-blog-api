import { Controller, Logger } from "@nestjs/common";
import { EventPattern, Payload } from "@nestjs/microservices";
import { KafkaProducer } from "./kafka.producer";
import { MAX_RETRIES, RETRY_DELAY_MS, TOPICS } from "./kafka.constants";
import { sleep } from "../utils";
import * as kafkaInterfaces from "./kafka.interfaces";
import { ProcessingManager } from "../processing/processing.manager";

@Controller()
export class KafkaConsumer {
  private readonly logger = new Logger(KafkaConsumer.name);

  constructor(
    private readonly kafkaProducer: KafkaProducer,
    private readonly processingManager: ProcessingManager,
  ) {}

  @EventPattern(TOPICS.INGEST)
  async handleIngest(@Payload() job: kafkaInterfaces.IngestJob) {
    await this.handle(job);
  }

  @EventPattern(TOPICS.RETRY)
  async handleRetry(@Payload() job: kafkaInterfaces.IngestJob) {
    await this.handle(job);
  }

  private async handle(job: kafkaInterfaces.IngestJob) {
    try {
      await this.processingManager.process(job);
    } catch (err: any) {
      const retryCount = (job.retryCount ?? 0) + 1;

      const nextJob: kafkaInterfaces.IngestJob = {
        ...job,
        retryCount,
        lastError: err?.message ?? "Unknown error",
      };

      if (retryCount > MAX_RETRIES) {
        this.logger.error("[DLQ EMIT]", nextJob);
        this.kafkaProducer.emitDlq(nextJob);
        return;
      }

      this.logger.warn("[RETRY EMIT]", nextJob);
      await sleep(RETRY_DELAY_MS);
      this.kafkaProducer.emitRetry(nextJob);
    }
  }
}