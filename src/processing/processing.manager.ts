import { Injectable, Logger } from '@nestjs/common';
import { ArticleRepository } from '../articles/article.repository';
import { ArticleStatus } from '../articles/article.enum';
import { IngestJob } from '../kafka/kafka.interfaces';
import { SourceResolver } from './source.resolver';
import { DedupManager } from './dedup/dedup.manager';
import { SimHash } from './dedup/content.simhash';
import { ContentNormalizer } from './dedup/content.normalizer';
import { AiManager } from './ai/ai.manager';

@Injectable()
export class ProcessingManager {
  private readonly logger = new Logger(ProcessingManager.name);

  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly sourceResolver: SourceResolver,
    private readonly dedupManager: DedupManager,
    private readonly aiManager: AiManager,
  ) {}

  async process(job: IngestJob): Promise<void> {
    const article = await this.articleRepository.findById(job.id);
    if (!article) return;

    if (article.status === ArticleStatus.DONE) return;

    const locked = await this.articleRepository.tryMarkProcessing(job.id);
    if (!locked) return;

    try {
      const fetcher = this.sourceResolver.resolve(article.source);
      const result = await fetcher.fetch(article.sourceUrl);

      const cleanContent = ContentNormalizer.readableNormalize(result.content);
      const dedupContent = ContentNormalizer.dedupNormalize(result.content);

      const simhash = SimHash.hash(dedupContent);
      const similarId = await this.dedupManager.findSimilar(simhash);

      if (similarId) {
        this.logger.warn(
          `[DEDUP] ${article.id} similar to ${similarId}`,
        );

        await this.articleRepository.updateData(article.id, {
          status: ArticleStatus.DUPLICATE,
          contentHash: simhash.toString(),
          originalContent: null,
          lastError: `Similar to ${similarId}`,
        });

        return;
      }

      const ai = await this.aiManager.enrich({
        title: result.title ?? 'Untitled',
        content: cleanContent,
      });

      if (!ai.summary || !ai.blogContent || !ai.category || !ai.difficulty || !ai.tags) {
        throw new Error('AI returned empty result');
      }

      await this.articleRepository.updateData(article.id, {
        status: ArticleStatus.DONE,
        title: ai.cleanTitle ?? result.title ?? 'Untitled',
        summary: ai.summary,
        blogContent: ai.blogContent,
        category: ai.category,
        difficulty: ai.difficulty,
        tags: ai.tags,
        originalContent: cleanContent,
        contentHash: simhash.toString(),
        lastError: null,
      });

      this.logger.log(`[DONE] ${job.id}`);
    } catch (err: any) {
      await this.articleRepository.markFailedAndIncrementRetry(
        job.id,
        err?.message ?? 'Unknown error',
      );
      throw err;
    }
  }
}