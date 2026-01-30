import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Article } from "./article.model";
import { ArticleStatus } from "./article.enum";
import { ArticleAttributes } from "./article.interfaces";

@Injectable()
export class ArticleRepository {
  constructor(
    @InjectModel(Article)
    private readonly articleModel: typeof Article,
  ) {}

  async findDoneWithPagination(
    limit: number,
    offset: number,
  ) {
    return this.articleModel.findAndCountAll({
      where: {
        status: ArticleStatus.DONE,
      },
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });
  }

  findAll() {
    return this.articleModel.findAll({
      order: [['createdAt', 'DESC']],
    });
  }

  findById(id: string) {
    return this.articleModel.findByPk(id);
  }

  findAllDone() {
    return this.articleModel.findAll({
      where: { status: ArticleStatus.DONE },
      order: [['createdAt', 'DESC']],
    });
  }

  findDoneById(id: string) {
    return this.articleModel.findOne({
      where: {
        id,
        status: ArticleStatus.DONE,
      }
    });
  }

  findBySourceUrl(source: string, sourceUrl: string ) {
    return this.articleModel.findOne({
      where: { source, sourceUrl },
    });
  }

  async createDraft(id: string, data: { source: string; sourceUrl: string }) {
    return this.articleModel.create({
      id,
      source: data.source,
      sourceUrl: data.sourceUrl,
      status: ArticleStatus.PENDING,
      title: null,
      originalContent: null,
      lastError: null,
      retryCount: 0,
    });
  }

  async updateData(
    id: string,
    data: Partial<ArticleAttributes>,
  ) {
    return this.articleModel.update(data, {
      where: { id },
    });
  }

  async tryMarkProcessing(id: string) {
    const [affected] = await this.articleModel.update(
      { status: ArticleStatus.PROCESSING },
      {
        where: {
          id,
          status: [ArticleStatus.PENDING, ArticleStatus.FAILED],
        },
      },
    );
    return affected > 0;
  }

  async markFailedAndIncrementRetry(id: string, errorMessage: string) {
    const article = await this.articleModel.findByPk(id);
    if (!article) return 0;

    const nextRetry = (article.retryCount ?? 0) + 1;

    await this.articleModel.update(
      {
        status: ArticleStatus.FAILED,
        retryCount: nextRetry,
        lastError: errorMessage,
      },
      { where: { id } },
    );

    return nextRetry;
  }

  deleteById(id: string) {
    return this.articleModel.destroy({
        where: { id }
    });
  }

  deleteAllCapacity() {
    return this.articleModel.destroy({
      where: {},
      truncate: true,
    });
  }
}