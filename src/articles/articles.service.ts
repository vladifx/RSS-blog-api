import { Injectable } from "@nestjs/common";
import { ArticleRepository } from "./article.repository";
import { ArticleClientDto } from "./articles.client.dto";

@Injectable()
export class ArticlesService {
  constructor(
    private readonly articleRepository: ArticleRepository,
  ) {}

  async findAllDonePaginated(page: number, limit: number) {
    const offset = (page - 1) * limit;

    const { rows, count } =
      await this.articleRepository.findDoneWithPagination(
        limit,
        offset,
      );

    return {
      page,
      limit,
      total: count,
      items: rows.map(this.toClientDto),
    };
  }

  async findAllDone(): Promise<ArticleClientDto[]> {
    const articles = await this.articleRepository.findAllDone();

    return articles.map(this.toClientDto);
  }

  async findDoneById(id: string): Promise<ArticleClientDto> {
    const article = await this.articleRepository.findDoneById(id);

    return this.toClientDto(article);
  }

  private toClientDto(article: any): ArticleClientDto {
    return {
      id: article.id,

      title: article.title,
      summary: article.summary,
      blogContent: article.blogContent,
      category: article.category,
      difficulty: article.difficulty,
      tags: article.tags,

      createdAt: article.createdAt,
    };
  }
}