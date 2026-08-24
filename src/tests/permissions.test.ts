import { describe, it, expect } from 'vitest';
import {
  getUserDocumentRole,
  canView,
  canEdit,
  canManageSharing,
  canDelete,
} from '../lib/permissions';

describe('Permissions & RBAC Model', () => {
  const sampleDoc = {
    id: 'doc-123',
    ownerId: 'user-prince',
    isPublic: false,
    publicRole: 'viewer',
    collaborators: [
      { userId: 'user-sarah', role: 'editor' },
      { userId: 'user-alex', role: 'viewer' },
    ],
  };

  it('should identify the document owner correctly', () => {
    const role = getUserDocumentRole(sampleDoc, 'user-prince');
    expect(role).toBe('owner');
    expect(canView(role)).toBe(true);
    expect(canEdit(role)).toBe(true);
    expect(canManageSharing(role)).toBe(true);
    expect(canDelete(role)).toBe(true);
  });

  it('should identify an assigned editor collaborator', () => {
    const role = getUserDocumentRole(sampleDoc, 'user-sarah');
    expect(role).toBe('editor');
    expect(canView(role)).toBe(true);
    expect(canEdit(role)).toBe(true);
    expect(canManageSharing(role)).toBe(false);
    expect(canDelete(role)).toBe(false);
  });

  it('should identify an assigned viewer collaborator with read-only rights', () => {
    const role = getUserDocumentRole(sampleDoc, 'user-alex');
    expect(role).toBe('viewer');
    expect(canView(role)).toBe(true);
    expect(canEdit(role)).toBe(false);
    expect(canManageSharing(role)).toBe(false);
    expect(canDelete(role)).toBe(false);
  });

  it('should deny access to unauthorized users on private documents', () => {
    const role = getUserDocumentRole(sampleDoc, 'user-stranger');
    expect(role).toBe('none');
    expect(canView(role)).toBe(false);
    expect(canEdit(role)).toBe(false);
  });

  it('should allow public access when isPublic is true', () => {
    const publicDoc = {
      ...sampleDoc,
      isPublic: true,
      publicRole: 'viewer',
    };
    const anonymousRole = getUserDocumentRole(publicDoc, null);
    expect(anonymousRole).toBe('viewer');
    expect(canView(anonymousRole)).toBe(true);
    expect(canEdit(anonymousRole)).toBe(false);
  });

  it('should allow public edit access when publicRole is editor', () => {
    const publicEditDoc = {
      ...sampleDoc,
      isPublic: true,
      publicRole: 'editor',
    };
    const role = getUserDocumentRole(publicEditDoc, 'user-unregistered');
    expect(role).toBe('editor');
    expect(canView(role)).toBe(true);
    expect(canEdit(role)).toBe(true);
  });
});
