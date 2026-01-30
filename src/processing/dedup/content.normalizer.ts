export class ContentNormalizer {
  static readableNormalize(text: string): string {
    return text
      .replace(/<img[^>]*>/gi, '')

      .replace(/<\/p>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')

      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]+/g, ' ')

      .split('\n')
      .map(line => line.trim())
      .join('\n')
      .trim();
  }

  static dedupNormalize(text: string): string {
    return text
      .toLowerCase()
      .replace(/\n+/g, ' ')
      .replace(/<img[^>]*>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[^a-zа-я0-9\s]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
}