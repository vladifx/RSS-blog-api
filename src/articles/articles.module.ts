import { Module } from '@nestjs/common';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { ArticleRepository } from "./article.repository";
import { SequelizeModule } from "@nestjs/sequelize";
import { Article } from "./article.model";

@Module({
  imports: [
    SequelizeModule.forFeature([Article]),
  ],
  controllers: [ArticlesController],
  providers: [
    ArticlesService,
    ArticleRepository,
  ],
  exports: [ArticleRepository]
})
export class ArticlesModule {}
