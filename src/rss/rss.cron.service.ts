import { Injectable, Logger } from "@nestjs/common";
import { RssFetcherService } from "./rss.fetcher.service";
import { Cron, CronExpression } from "@nestjs/schedule";
import { IngestService } from "../ingest/ingest.service";
import { RssSourceConfig } from "./rss.interfaces";
import { RssSourceRepository } from "./rss.repository";

@Injectable()
export class RssCronService {
  private readonly logger = new Logger(RssCronService.name);

  private readonly sources: RssSourceConfig[] = [
    { source: 'stackoverflow', feedUrl: 'https://stackoverflow.blog/feed/'},
    { source: 'feedburner', feedUrl: 'https://feeds.feedburner.com/TechViral'},
    { source: 'bbc', feedUrl: 'https://feeds.bbci.co.uk/news/technology/rss.xml?edition=int' },
    { source: 'habr', feedUrl: 'https://habr.com/ru/rss/articles/' },
  ];

  constructor(
    private readonly fetcher: RssFetcherService,
    private readonly ingestService: IngestService,
    private readonly rssSourceRepository: RssSourceRepository
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async runCronRss() {
    this.logger.log('[RSS] Cron started');

    for (const config of this.sources) {
      const processed = await this.tryProcessSource(config);

      if (processed) return;
    }

    this.logger.error('[RSS] No new articles found');
  }

  private async tryProcessSource(
    config: RssSourceConfig,
  ): Promise<boolean> {
    const { source, feedUrl } = config;

    this.logger.log(`[RSS] Checking source: ${source}`);
    await this.rssSourceRepository.upsertSource({
      source,
      feedUrl,
    });

    const cursor = await this.rssSourceRepository.findBySource(source);
    const feed = await this.fetcher.fetch(feedUrl);

    if (!feed?.items?.length) {
      this.logger.log(`[RSS] Empty feed: ${source}`);
      return false;
    }

    for (const item of feed.items) {
      if (!item.link) continue;

      if (cursor?.lastSourceUrl === item.link) {
        this.logger.warn(`[RSS] Reached cursor for ${source}`);
        return false;
      }

      this.logger.log(
        `[RSS] New article found (${source}): ${item.link}`,
      );

      try {
        const result = await this.ingestService.ingest({
          source,
          sourceUrl: item.link,
          title: item.title ?? 'Untitled',
        });

        if (result?.status === 'SKIPPED') {
          this.logger.log(`[RSS] Skip duplicate, continue`);
          continue;
        }

        await this.rssSourceRepository.updateCursor(
          source,
          item.link,
        );

        return true;

      } catch (err) {
        this.logger.error(
          `[RSS] Failed ingest for ${item.link}, continue`,
          err,
        );
        continue;
      }
    }
    return false;
  }
}