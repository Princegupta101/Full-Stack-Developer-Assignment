import { UserRole } from './types';

export interface MinimalDocument {
  id: string;
  ownerId: string;
  isPublic: boolean;
  publicRole?: string;
  collaborators?: Array<{
    userId: string;
    role: string;
  }>;
}

/**
 * Determines the role of a user in relation to a specific document.
 */
export function getUserDocumentRole(
  document: MinimalDocument,
  userId: string | null | undefined
): UserRole {
  if (!userId) {
    if (document.isPublic) {
      return document.publicRole === 'editor' ? 'editor' : 'viewer';
    }
    return 'none';
  }

  if (document.ownerId === userId) {
    return 'owner';
  }

  const collaborator = document.collaborators?.find((c) => c.userId === userId);
  if (collaborator) {
    return collaborator.role === 'editor' ? 'editor' : 'viewer';
  }

  if (document.isPublic) {
    return document.publicRole === 'editor' ? 'editor' : 'viewer';
  }

  return 'none';
}

/**
 * Checks if a user has permission to view a document.
 */
export function canView(role: UserRole): boolean {
  return role === 'owner' || role === 'editor' || role === 'viewer';
}

/**
 * Checks if a user has permission to edit document contents.
 */
export function canEdit(role: UserRole): boolean {
  return role === 'owner' || role === 'editor';
}

/**
 * Checks if a user has permission to change sharing settings or add/remove collaborators.
 */
export function canManageSharing(role: UserRole): boolean {
  return role === 'owner';
}

/**
 * Checks if a user has permission to delete or archive a document.
 */
export function canDelete(role: UserRole): boolean {
  return role === 'owner';
}
