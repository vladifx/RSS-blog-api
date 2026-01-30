import { Inject, Injectable, OnModuleInit } from "@nestjs/common";
import { KAFKA_CLIENT, TOPICS } from "./kafka.constants";
import { ClientKafka } from "@nestjs/microservices";
import { IngestJob } from "./kafka.interfaces";

@Injectable()
export class KafkaProducer implements OnModuleInit {

  constructor(
    @Inject(KAFKA_CLIENT)
    private readonly client: ClientKafka
  ) {}

  async onModuleInit() {
    await this.client.connect();
    console.log('[KAFKA PRODUCER] connected');
  }

  emitIngest(job: IngestJob) {
    console.log('[KAFKA PRODUCER] emit', job);
    return this.client.emit(TOPICS.INGEST, job);
  }

  emitRetry(job: IngestJob) {
    return this.client.emit(TOPICS.RETRY, job);
  }

  emitDlq(job: IngestJob) {
    return this.client.emit(TOPICS.DLQ, job);
  }
}