import { AiEnrichInput } from './ai.interfaces';

export function buildPrompt(input: AiEnrichInput): string {
  return `
You are a content enrichment engine.

TASK:
Transform the raw article text into a clean, readable blog post.

CRITICAL RULES:
- you have to make a unique article that doesn't look like plagiarism
- translate everything into English
- preserve ALL key facts, events, quotes and details
- keep the original article structure and flow
- remove only:
  - unrelated side news
  - navigation or call-to-action blocks
- rewrite sentences for clarity, but keep the same meaning
- keep paragraph breaks
- plain text only
- DO NOT summarize
- DO NOT shorten the content
- DO NOT markdown
- DO NOT explanations

LINK HANDLING RULES:
- remove direct URLs
- if the author mentions a project, rewrite it in a neutral informational way
- DO NOT encourage users to leave the platform

TAGS RULES:
- must be lowercase
- max 6 tags

CATEGORY RULES:
- must be lowercase

SUMMARY RULE:
- summary max 3 sentences
- summary is SHORT
- blogContent is FULL

OUTPUT JSON ONLY:

{
  "title": string,
  "summary": string,
  "blogContent": string,
  "category": string,
  "difficulty": "beginner" | "intermediate" | "advanced",
  "tags": string[]
}

Article title:
"${input.title}"

Article content:
"""
${input.content.slice(0, 100000)}
"""
`;
}