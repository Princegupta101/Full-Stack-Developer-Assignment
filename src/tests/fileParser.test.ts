import { describe, it, expect } from 'vitest';
import {
  parseMarkdown,
  parsePlainText,
  convertHtmlToMarkdown,
  stripHtml,
} from '../lib/fileParser';

describe('File Parser & Format Conversion', () => {
  describe('Markdown Parser', () => {
    it('should parse markdown and extract H1 heading as title', async () => {
      const mdContent = `# Engineering RFC: Real-time Sync\n\nThis is a **bold** paragraph with a [link](https://ajaia.com).\n\n- Task 1\n- Task 2`;
      const result = await parseMarkdown(mdContent);

      expect(result.title).toBe('Engineering RFC: Real-time Sync');
      expect(result.fileType).toBe('markdown');
      expect(result.contentHtml).toContain('Engineering RFC: Real-time Sync');
      expect(result.contentHtml).toContain('<strong>bold</strong>');
      expect(result.contentHtml).toContain('<ul>');
    });

    it('should use default title when no H1 exists in markdown', async () => {
      const mdContent = `## Section 1\n\nSome introductory content.`;
      const result = await parseMarkdown(mdContent, 'Custom Default');

      expect(result.title).toBe('Custom Default');
      expect(result.contentHtml).toContain('<h2>Section 1</h2>');
    });
  });

  describe('Plain Text Parser', () => {
    it('should chunk plain text by double newlines into HTML paragraphs', () => {
      const text = `Document Title\n\nFirst paragraph here.\n\nSecond paragraph here with line\nbreak.`;
      const result = parsePlainText(text);

      expect(result.title).toBe('Document Title');
      expect(result.fileType).toBe('text');
      expect(result.contentHtml).toContain('<p>Document Title</p>');
      expect(result.contentHtml).toContain('<p>First paragraph here.</p>');
      expect(result.contentHtml).toContain('<p>Second paragraph here with line<br/>break.</p>');
    });
  });

  describe('HTML to Markdown Export Conversion', () => {
    it('should convert HTML tags back to clean Markdown', () => {
      const html = '<h1>Heading One</h1><p>This is <strong>bold</strong> and <em>italic</em>.</p>';
      const md = convertHtmlToMarkdown(html);

      expect(md).toContain('# Heading One');
      expect(md).toContain('**bold**');
      expect(md).toContain('_italic_');
    });
  });

  describe('HTML Stripper Utility', () => {
    it('should strip all HTML tags and leave clean readable text', () => {
      const html = '<h1>Title</h1><p>Content with <a href="#">link</a> and <code>code</code>.</p>';
      const text = stripHtml(html);

      expect(text).toBe('TitleContent with link and code.');
    });
  });
});
