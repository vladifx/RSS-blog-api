import { Optional } from "sequelize";
import { ArticleAttributes } from "./article.interfaces";

export type ArticleCreationAttributes = Optional<
  ArticleAttributes,
  | 'title'
  | 'originalContent'
  | 'blogContent'
  | 'summary'
  | 'category'
  | 'difficulty'
  | 'tags'
  | 'retryCount'
  | 'lastError'
>;