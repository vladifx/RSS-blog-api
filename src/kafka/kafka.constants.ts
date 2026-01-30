export const KAFKA_CLIENT = 'KAFKA_CLIENT';
export const MAX_RETRIES = 3;
export const RETRY_DELAY_MS = 5_000;

export const TOPICS = {
  INGEST: 'articles.ingest',
  RETRY: 'articles.retry',
  DLQ: 'articles.dlq',
} as const;

