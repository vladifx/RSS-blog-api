import { Injectable } from "@nestjs/common";
import { ArticleRepository } from '../articles/article.repository';
import { RssCronService } from '../rss/rss.cron.service';
import { RssSourceRepository } from '../rss/rss.repository';
import { IngestService } from "../ingest/ingest.service";

@Injectable()
export class AdminConsole {
  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly rssCronService: RssCronService,
    private readonly ingestService: IngestService,
    private readonly rssSourceRepository: RssSourceRepository,
  ) {}

  async getAllArticles() {
    return await this.articleRepository.findAll();
  }

  async getArticleById(id: string) {
    return await this.articleRepository.findById(id);
  }

  async deleteArticle(id: string) {
    return await this.articleRepository.deleteById(id);
  }

  async deleteAllArt() {
    return await this.articleRepository.deleteAllCapacity();
  }

  async callIngest(body) {
    return await this.ingestService.ingest(body);
  };

  async triggerRss() {
    return await this.rssCronService.runCronRss();
  }

  async getRssSources() {
    return await this.rssSourceRepository.findAll();
  }

  async resetRssCursor(source: string) {
    return await this.rssSourceRepository.updateCursor(source, null);
  }

  async deleteRssSource(source: string) {
    return await this.rssSourceRepository.deleteSource(source);
  }
}