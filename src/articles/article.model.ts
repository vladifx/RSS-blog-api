import { Table, Column, Model, DataType, PrimaryKey, Default, Unique, } from "sequelize-typescript";
import { ArticleStatus } from './article.enum';
import { ArticleAttributes } from "./article.interfaces";
import { ArticleCreationAttributes } from "./article.types";

@Table({
  tableName: 'articles',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['source', 'sourceUrl'],
    },
  ],
})
export class Article extends Model<ArticleAttributes, ArticleCreationAttributes> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  declare id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare source: string;

  @Unique
  @Column({ type: DataType.STRING, allowNull: false })
  declare sourceUrl: string;

  @Column({ type: DataType.ENUM(...Object.values(ArticleStatus)), allowNull: false, })
  declare status: ArticleStatus;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare title: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare originalContent: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare blogContent: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  declare contentHash: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare summary: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  declare category: string | null;

  @Column({
    type: DataType.ENUM('beginner', 'intermediate', 'advanced'),
    allowNull: true,
  })
  declare difficulty: 'beginner' | 'intermediate' | 'advanced' | null;

  @Column({
    type: DataType.JSONB,
    allowNull: false,
    defaultValue: [],
  })
  declare tags: string[];

  @Default(0)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare retryCount: number;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare lastError: string | null;

}