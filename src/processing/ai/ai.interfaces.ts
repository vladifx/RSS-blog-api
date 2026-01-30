export interface AiEnrichInput {
  title: string;
  content: string;
}

export interface AiEnrichResult {
  cleanTitle: string | null;
  summary: string | null;
  blogContent: string | null;
  category: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | null;
  tags: string[];
}