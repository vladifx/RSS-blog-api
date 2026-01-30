export interface IngestJob {
  id: string;          
  source: string;
  sourceUrl: string;
  retryCount?: number;
  lastError?: string;
}
