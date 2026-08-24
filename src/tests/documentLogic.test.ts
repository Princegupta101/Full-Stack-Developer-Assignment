import { describe, it, expect } from 'vitest';
import { DOCUMENT_TEMPLATES, SEEDED_USERS } from '../lib/seedData';

describe('Document Logic & Seed Data', () => {
  it('should have all 4 seeded users with valid roles and emails', () => {
    expect(SEEDED_USERS.length).toBe(4);
    const prince = SEEDED_USERS.find((u) => u.email === 'pgupta28349@gmail.com');
    expect(prince).toBeDefined();
    expect(prince?.name).toBe('Prince Gupta');

    const reviewer = SEEDED_USERS.find((u) => u.email === 'reviewer@ajaia.com');
    expect(reviewer).toBeDefined();
  });

  it('should include ready-to-use document templates', () => {
    expect(DOCUMENT_TEMPLATES.length).toBeGreaterThanOrEqual(3);
    const prd = DOCUMENT_TEMPLATES.find((t) => t.id === 'template-prd');
    expect(prd).toBeDefined();
    expect(prd?.contentHtml).toContain('Product Requirements Document');
  });
});
