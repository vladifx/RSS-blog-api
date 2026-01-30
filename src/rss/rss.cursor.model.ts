import { Column, DataType, Model, PrimaryKey, Table, } from "sequelize-typescript";

@Table({
  tableName: 'rss_sources',
  timestamps: true
})
export class RssCursorSource extends Model {
  @PrimaryKey
  @Column(DataType.STRING)
  declare source: string;

  @Column(DataType.STRING)
  declare feedUrl: string;

  @Column(DataType.STRING)
  declare lastSourceUrl: string | null;

  @Column(DataType.DATE)
  declare lastFetchedAt: Date | null;
}