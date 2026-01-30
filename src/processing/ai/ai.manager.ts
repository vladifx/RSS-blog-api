import { Injectable, Logger } from '@nestjs/common';
import { AiEnrichInput, AiEnrichResult } from './ai.interfaces';
import { buildPrompt } from './ai.prompt';
import { safeJsonParse } from "../../utils";
import { GoogleGenAI } from "@google/genai";

const EMPTY_RESULT: AiEnrichResult = {
  cleanTitle: null,
  summary: null,
  blogContent: null,
  category: null,
  difficulty: null,
  tags: [],
};

@Injectable()
export class AiManager {
  private readonly logger = new Logger(AiManager.name);
  private readonly client: GoogleGenAI;

  constructor() {
    this.client = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!,
    });
  }

  async enrich(input: AiEnrichInput): Promise<AiEnrichResult> {
    try {
      const prompt = buildPrompt(input);

      const result = await this.client.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
      });

      const text = result.text;
      if (!text) return EMPTY_RESULT;

      const parsed = safeJsonParse(text);
      if (!parsed) {
        this.logger.warn('AI returned invalid JSON');
        return EMPTY_RESULT;
      }

      return {
        cleanTitle: parsed.title ?? null,
        summary: parsed.summary ?? null,
        blogContent: parsed.blogContent ?? null,
        category: parsed.category ?? null,
        difficulty: parsed.difficulty ?? null,
        tags: Array.isArray(parsed.tags)
          ? parsed.tags.slice(0, 6)
          : [],
      };
    } catch (err) {
      this.logger.warn('AI enrichment failed', err as any);
      return EMPTY_RESULT;
    }
  }
}

