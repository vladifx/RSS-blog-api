import { ArticleStatus } from "./article.enum";

export interface ArticleAttributes {
  id: string;
  source: string;
  sourceUrl: string;
  status: ArticleStatus;

  title: string | null;
  originalContent: string | null;
  blogContent: string | null;

  contentHash: string | null;
  summary: string | null;
  category: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | null;
  tags: string[];

  retryCount: number;
  lastError: string | null;
}