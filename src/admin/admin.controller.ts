import { Controller, Get, Post, Delete, Param, Body, InternalServerErrorException,
  NotFoundException, BadRequestException, HttpCode, } from "@nestjs/common";
import { AdminConsole } from './admin.console';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminConsole: AdminConsole,
  ) {}
// Article
  @Get('articles')
  async getAllArticles() {
    try {
      const articles = await this.adminConsole.getAllArticles();

      return {
        count: articles.length,
        items: articles,
      };
    } catch (err) {
      throw new InternalServerErrorException('Failed to load articles');
    }
  }

  @Get('articles/:id')
  async getArticle(@Param('id') id: string) {
    const article = await this.adminConsole.getArticleById(id);

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return article;
  }

  @Delete('articles/:id')
  async deleteArticle(@Param('id') id: string) {
    const deleted = await this.adminConsole.deleteArticle(id);

    if (!deleted) {
      throw new NotFoundException('Article not found');
    }

    return { success: true };
  }

  @Delete("clean-db")
  async deleteAll() {
    try {
      await this.adminConsole.deleteAllArt()

      return {
        success: true,
        message: 'All articles removed',
      };
    } catch (err) {
      throw new InternalServerErrorException('Failed to delete articles');
    }
  }

  @Post('articles/ingest')
  @HttpCode(200)
  async callIngest(@Body() body: {
    source: string;
    sourceUrl: string;
    title?: string;
  }) {
    try {
      return await this.adminConsole.callIngest(body);
    } catch (err: any) {
      throw new InternalServerErrorException('Ingest failed');
    }
  }
// RSS
  @Post('rss/trigger')
  @HttpCode(200)
  async triggerRssOnce() {
    try {
      await this.adminConsole.triggerRss();
      return { status: 'ok' };
    } catch (err) {
      return {
        status: 'error',
        message: err.message ?? 'RSS failed',
      };
    }
  }

  @Get('rss/sources')
  async getRssSources() {
    try {
      const sources = await this.adminConsole.getRssSources();

      return {
        count: sources.length,
        items: sources,
      };
    } catch (err) {
      throw new InternalServerErrorException('Failed to load RSS sources');
    }
  }

  @Post('rss/source/reset/:source')
  @HttpCode(200)
  async resetRssCursor(@Param('source') source: string) {
    try {
      await this.adminConsole.resetRssCursor(source);
      return { reset: true };
    } catch {
      throw new BadRequestException('Invalid source');
    }
  }

  @Delete('rss/source/:source')
  async deleteSource(@Param('source') source: string) {
    const deleted = await this.adminConsole.deleteRssSource(source);

    if (!deleted) {
      throw new NotFoundException('Article not found');
    }

    return { success: true };
  }
}