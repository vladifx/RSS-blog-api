import { Controller, DefaultValuePipe, Get, NotFoundException,
  Param, ParseIntPipe, ParseUUIDPipe, Query } from "@nestjs/common";
import { ArticlesService } from './articles.service';
import { Throttle } from "@nestjs/throttler";

@Controller("articles")
export class ArticlesController {
  constructor(
    private readonly articlesService: ArticlesService,
  ) {}

  @Get()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async getAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,
  ) {
    const pageNum = Math.max(1, page || 1);
    const limitNum = Math.min(50, Math.max(1, limit || 10));

    return this.articlesService.findAllDonePaginated(pageNum, limitNum);
  }

  @Get(":id")
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async getOne(@Param("id", new ParseUUIDPipe({ version: "4"})) id: string) {
    const article = await this.articlesService.findDoneById(id);
    if (!article) {
      throw new NotFoundException('Article not found');
    }
    return article;
  }
}