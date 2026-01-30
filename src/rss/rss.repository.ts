import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { RssCursorSource } from "./rss.cursor.model";

@Injectable()
export class RssSourceRepository {
  constructor(
    @InjectModel(RssCursorSource)
    private readonly rssCursorModel: typeof RssCursorSource,
  ) {}

  findAll() {
    return this.rssCursorModel.findAll();
  }

  findBySource(source: string) {
    return this.rssCursorModel.findByPk(source);
  }

  deleteSource(source: string) {
    return this.rssCursorModel.destroy({ where: { source } });
  }

  async updateCursor(source: string, url: string | null) {
    await this.rssCursorModel.upsert({
      source,
      lastSourceUrl: url,
      lastFetchedAt: new Date(),
    });
  }

  async upsertSource(params: {
    source: string;
    feedUrl: string;
  }): Promise<void> {
    const { source, feedUrl } = params;

    const existing = await this.findBySource(source);

    if (!existing) {
      await this.rssCursorModel.create({
        source,
        feedUrl,
        lastSourceUrl: null,
        lastFetchedAt: null,
      });
      return;
    }

    if (!existing.feedUrl || existing.feedUrl !== feedUrl) {
      await existing.update({ feedUrl });
    }
  }
}
