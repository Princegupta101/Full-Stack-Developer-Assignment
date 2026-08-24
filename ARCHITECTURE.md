# Architecture Note — Ajaia Docs

This document outlines the architectural decisions, trade-offs, security model, and engineering priorities chosen for the Ajaia collaborative document editor.

---

## 1. System Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Next.js 14 Frontend                  │
│  ┌────────────────────┐         ┌────────────────────┐ │
│  │   TipTap Editor    │         │  Document Dashboard│ │
│  │  - Rich Text marks │         │  - Role Filters    │ │
│  │  - Bubble Toolbar  │         │  - Search & Star   │ │
│  │  - Autosave state  │         │  - File Importer   │ │
│  └─────────┬──────────┘         └─────────┬──────────┘ │
└────────────┼──────────────────────────────┼────────────┘
             │ (REST / JSON / Multipart)    │
┌────────────▼──────────────────────────────▼────────────┐
│                 Next.js App Router API                 │
│  ┌──────────────────────────────────────────────────┐  │
│  │  RBAC Middleware & Permissions Gate               │  │
│  │  - canView / canEdit / canManageSharing / canDelete │  │
│  └────────────────────────┬─────────────────────────┘  │
│                           │                            │
│  ┌────────────────────────▼─────────────────────────┐  │
│  │  File Ingestion Pipeline                         │  │
│  │  - Mammoth (.docx) / Marked (.md) / Plain text   │  │
│  └────────────────────────┬─────────────────────────┘  │
└───────────────────────────┼────────────────────────────┘
                            │
┌───────────────────────────▼────────────────────────────┐
│                    Prisma ORM Layer                    │
│             (SQLite Database: prisma/dev.db)            │
│  - User, Document, Collaborator, Version, Comment      │
└────────────────────────────────────────────────────────┘
```

---

## 2. Key Engineering Priorities & Rationale

### A. TipTap as the Rich Text Foundation
- **Why TipTap?** Built on ProseMirror, TipTap offers headless, declarative schema management, extensible node/mark pipelines, and strict separation between DOM representation and underlying document structure.
- **Trade-off**: Compared to simpler textarea-based markdown editors, TipTap requires configuring individual extensions (Underline, TaskList, Table), but delivers a first-class WYSIWYG experience matching Google Docs conventions.

### B. SQLite + Prisma for Predictable Local & Edge Persistence
- **Why SQLite + Prisma?** Zero-configuration setup, full ACID compliance, and instant local execution without external credential dependencies. The schema migration model guarantees typed entities (`Document`, `DocumentCollaborator`, `DocumentVersion`, `Comment`).
- **Production Scalability**: The Prisma schema can be pointed to Postgres or Supabase simply by updating the datasource provider string.

### C. Explicit Role-Based Access Control (RBAC)
- All mutating endpoints (`PUT`, `DELETE`, `/share`, `/versions`) enforce strict access rules:
  - **Owner**: Mutation, sharing management, document deletion.
  - **Editor**: Content updates, version snapshots, comment posting.
  - **Viewer**: Read-only access enforced at both API and UI layer.

### D. File Ingestion Pipeline
- Document ingestion converts external file types into rich semantic HTML:
  - `.docx` files are parsed via `mammoth`, preserving headings, lists, tables, and bold/italic styles while filtering out Word metadata.
  - `.md` files are parsed with `marked`, extracting H1 headings as document titles.
  - `.txt` files chunk raw paragraphs into formatted `<p>` tags.

---

## 3. State Management & Synchronization

- **Optimistic Autosave**: The editor updates local state immediately, while a debounced network worker (1200ms) syncs modifications to SQLite in the background, updating the UI status indicator (`Saving...` -> `All changes saved to SQLite`).
- **Simulated Multi-User Testing**: An `AuthContext` provides instantaneous user switching among seeded accounts (`Prince Gupta`, `Sarah Connor`, `Alex Rivera`, `Reviewer`) to facilitate evaluation of sharing permissions without requiring OAuth setup.

---

## 4. What Was Deprioritized & Next Steps

### Deprioritized for MVP Timebox:
1. **CRDT / Yjs WebSocket Sync**: True multi-cursor peer-to-peer real-time editing was substituted with optimistic autosave, presence indicators, and version snapshots to ensure stability and deterministic reviewer testing within the 4-6 hour constraint.
2. **Enterprise SSO / OAuth**: Replaced by seeded multi-role user switcher for frictionless local evaluation.

### Future Roadmap (Next 2-4 Hours):
- WebRTC / Yjs provider integration for live collaborative multi-cursor presence.
- AI inline autocomplete and summarization slash commands (`/ai summarize`, `/ai rewrite`).
- Full-text search indexing via SQLite FTS5.
