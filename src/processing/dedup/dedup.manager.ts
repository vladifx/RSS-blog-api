import { Injectable, Logger } from '@nestjs/common';
import { ArticleRepository } from '../../articles/article.repository';
import { SimHash } from "./content.simhash";

const SIMHASH_THRESHOLD = 3;

@Injectable()
export class DedupManager {
  private readonly logger = new Logger(DedupManager.name);

  constructor(
    private readonly articleRepository: ArticleRepository,
  ) {}

  async findSimilar(simhash: bigint): Promise<string | null> {
    const articles = await this.articleRepository.findAll();

    for (const article of articles) {
      if (!article.contentHash) continue;

      const existing = BigInt(article.contentHash);
      const distance = SimHash.hammingDistance(simhash, existing);

      if (distance <= SIMHASH_THRESHOLD) {
        return article.id;
      }
    }

    return null;
  }
}