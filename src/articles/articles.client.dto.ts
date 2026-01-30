export class ArticleClientDto {
  id: string;

  title: string;
  summary: string | null;
  blogContent: string;
  category: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | null;
  tags: string[];

  createdAt: Date;
}