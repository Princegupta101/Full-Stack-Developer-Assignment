import mammoth from 'mammoth';
import { marked } from 'marked';
import TurndownService from 'turndown';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
});

// Configure custom turndown rules if needed for tables/lists
turndownService.addRule('taskItem', {
  filter: (node) => {
    return (
      node.nodeName === 'LI' &&
      node.getAttribute('data-type') === 'taskItem'
    );
  },
  replacement: (content, node) => {
    const isChecked = (node as HTMLElement).getAttribute('data-checked') === 'true';
    return `${isChecked ? '[x]' : '[ ]'} ${content.trim()}\n`;
  },
});

export interface ParsedDocumentResult {
  title: string;
  contentHtml: string;
  fileType: string;
}

/**
 * Parses markdown text into HTML content and extracts a title.
 */
export async function parseMarkdown(markdownText: string, defaultTitle: string = 'Imported Markdown Document'): Promise<ParsedDocumentResult> {
  const lines = markdownText.split('\n');
  let title = defaultTitle;

  // Extract first H1 if available as title
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('# ')) {
      title = trimmed.replace(/^#\s+/, '').trim();
      break;
    }
  }

  const html = await marked.parse(markdownText);
  return {
    title,
    contentHtml: html as string,
    fileType: 'markdown',
  };
}

/**
 * Parses plain text into formatted HTML paragraphs.
 */
export function parsePlainText(plainText: string, defaultTitle: string = 'Imported Text Document'): ParsedDocumentResult {
  const lines = plainText.split('\n');
  let title = defaultTitle;

  if (lines.length > 0 && lines[0].trim().length > 0) {
    const candidate = lines[0].trim();
    if (candidate.length < 80) {
      title = candidate;
    }
  }

  const paragraphs = plainText
    .split(/\n\s*\n/)
    .map((chunk) => `<p>${escapeHtml(chunk.trim()).replace(/\n/g, '<br/>')}</p>`)
    .join('');

  return {
    title,
    contentHtml: paragraphs || '<p></p>',
    fileType: 'text',
  };
}

/**
 * Parses a .docx Buffer or ArrayBuffer into HTML using Mammoth.
 */
export async function parseDocx(buffer: Buffer | ArrayBuffer, defaultTitle: string = 'Imported Word Document'): Promise<ParsedDocumentResult> {
  const result = await mammoth.convertToHtml({ buffer: Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer) });
  const html = result.value;

  // Attempt to extract title from first heading or first line
  const headingMatch = html.match(/<h1[^>]*>(.*?)<\/h1>/i);
  let title = defaultTitle;
  if (headingMatch && headingMatch[1]) {
    title = stripHtml(headingMatch[1]);
  }

  return {
    title,
    contentHtml: html || '<p></p>',
    fileType: 'docx',
  };
}

/**
 * Converts document HTML to Markdown.
 */
export function convertHtmlToMarkdown(html: string): string {
  return turndownService.turndown(html || '');
}

/**
 * Strips HTML tags to plain text.
 */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
}

/**
 * Escapes HTML characters.
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
