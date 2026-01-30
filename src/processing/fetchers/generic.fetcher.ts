import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import * as cheerio from "cheerio";
import { FullTextResult, SourceFetcher } from "./fetchers.interface";

@Injectable()
export class GenericFetcher implements SourceFetcher {
  private readonly logger = new Logger(GenericFetcher.name);

  async fetch(url: string): Promise<FullTextResult> {
    this.logger.log(`Fetching generic full text: ${url}`);

    const { data: html } = await axios.get(url, {
      timeout: 15_000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
          '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        Referer: 'https://www.google.com/',
      },
    });

    const $ = cheerio.load(html);

    $('script, style, nav, footer, header, aside').remove();

    const title =
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="title"]').attr('content') ||
      $('title').text().trim() ||
      'Untitled';

    const paragraphs: string[] = [];

    $('article p, main p, p').each((_, el) => {
      const text = $(el).text().replace(/\s+/g, ' ').trim();
      if (text.length > 80) {
        paragraphs.push(text);
      }
    });

    if (!paragraphs.length) {
      this.logger.warn(`Fallback extraction for ${url}`);

      const fallback = $('body')
        .text()
        .replace(/\s+/g, ' ')
        .trim();

      if (fallback.length < 500) {
        throw new Error('No meaningful content extracted');
      }

      return {
        title,
        content: fallback.slice(0, 100_000),
      };
    }

    const content = paragraphs.join('\n\n').slice(0, 100_000);

    return {
      title,
      content,
    };
  }
}