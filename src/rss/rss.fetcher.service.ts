import { Injectable, Logger } from "@nestjs/common";
import Parser, { Output } from "rss-parser";

@Injectable()
export class RssFetcherService {
  private readonly logger = new Logger(RssFetcherService.name);
  private readonly parser = new Parser({ timeout: 10000 });

  async fetch(feedUrl: string): Promise<Output<any> | null>  {
    try {
      this.logger.log(`Fetching RSS: ${feedUrl}`);

      const feed = await this.parser.parseURL(feedUrl);
      if (!feed?.items?.length) return null;

      return feed;
    } catch (err) {
      this.logger.error(`RSS fetching failed: ${feedUrl}`, err as any)
      return null;
    }
  }
}