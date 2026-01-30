export const sleep = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

export function safeJsonParse(text: string): any | null {
  try {
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');

    if (jsonStart === -1 || jsonEnd === -1) return null;

    const raw = text.slice(jsonStart, jsonEnd + 1);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}