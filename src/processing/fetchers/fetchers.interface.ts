export interface FullTextResult {
  title: string;
  content: string;
}

export interface SourceFetcher {
  fetch(url: string): Promise<FullTextResult>;
}