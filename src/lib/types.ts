export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  role: string;
  createdAt?: Date | string;
}

export interface DocumentCollaborator {
  id: string;
  documentId: string;
  userId: string;
  role: 'editor' | 'viewer';
  addedAt: Date | string;
  user: User;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  title: string;
  contentHtml: string;
  contentJson: string;
  versionNumber: number;
  summary?: string | null;
  createdById: string;
  createdAt: Date | string;
  createdBy?: User;
}

export interface Comment {
  id: string;
  documentId: string;
  userId: string;
  content: string;
  isResolved: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  user: User;
}

export interface Attachment {
  id: string;
  documentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileData: string;
  uploadedById: string;
  createdAt: Date | string;
  uploadedBy?: User;
}

export interface DocumentItem {
  id: string;
  title: string;
  contentHtml: string;
  contentJson: string;
  ownerId: string;
  owner?: User;
  isStarred: boolean;
  isArchived: boolean;
  isPublic: boolean;
  publicRole: 'viewer' | 'editor';
  createdAt: Date | string;
  updatedAt: Date | string;
  collaborators?: DocumentCollaborator[];
  versions?: DocumentVersion[];
  comments?: Comment[];
  attachments?: Attachment[];
  userRole?: 'owner' | 'editor' | 'viewer' | 'none';
}

export type UserRole = 'owner' | 'editor' | 'viewer' | 'none';
