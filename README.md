# Ajaia Docs — AI-Native Collaborative Document Editor

A lightweight, high-performance collaborative document editor inspired by Google Docs, built with Next.js 14, TypeScript, TipTap rich text engine, and SQLite persistence.

---

## Features

### 1. Document Creation & Rich Text Editing
- **Modern WYSIWYG Editor**: Built on TipTap with support for:
  - Text styling: Bold, Italic, Underline, Strikethrough, Highlight
  - Heading hierarchy: H1, H2, H3
  - Structure: Bulleted lists, numbered lists, interactive checklists
  - Media & blocks: Blockquotes, code blocks, tables (add/remove rows & columns), dividers, images
- **Inline Selection Bubble Toolbar**: Quick contextual formatting when highlighting text.
- **Document Metrics & Autosave**: Live word count, character count, estimated reading time, and debounced persistence indicator.

### 2. Multi-Format File Ingestion & Export
- **File Upload / Import**:
  - Word documents (`.docx`) parsed into clean HTML structure using `mammoth`.
  - Markdown files (`.md`) parsed with heading extraction.
  - Plain text files (`.txt`) with paragraph formatting.
- **Export Options**:
  - Export to Markdown (`.md`)
  - Export to Standalone HTML (`.html`)
  - Export to Plain Text (`.txt`)
  - Print / Save as PDF with clean document styling

### 3. Role-Based Access Control & Sharing
- **Ownership & Roles**:
  - **Owner**: Full control (edit, rename, manage collaborators, delete document).
  - **Editor**: Can edit content, manage comments, and create version snapshots.
  - **Viewer**: Read-only access with an alert banner and disabled editor controls.
- **Link Sharing**: Toggle between Restricted (invited only) and Public access (Viewer or Editor).
- **Multi-User Switcher**: Header account switcher to test multi-user sharing flows with seeded accounts.

### 4. Version History & Comments
- **Snapshot Versioning**: Chronological revision history with preview and one-click restore.
- **Document Comments**: Real-time discussion thread with comment author avatars, resolution status, and deletion.

---

## Seeded Test Accounts

| Name | Email | Role |
| :--- | :--- | :--- |
| **Prince Gupta** | `pgupta28349@gmail.com` | Candidate / Primary Owner |
| **Sarah Connor** | `sarah@ajaia.internal` | Product Lead |
| **Alex Rivera** | `alex@ajaia.internal` | Staff Engineer |
| **Assessment Reviewer** | `reviewer@ajaia.com` | Hiring Reviewer |

*Use the user switcher dropdown in the top-right corner to test different user perspectives.*

---

## Getting Started

### Prerequisites
- Node.js 18+ or 20+
- npm 9+

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Push database schema & seed test accounts
npm run db:push
npm run db:seed

# 3. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Running Automated Tests

```bash
npm test
```

Runs the Vitest suite covering:
- Role-based permissions (`src/tests/permissions.test.ts`)
- File format parsing and markdown converters (`src/tests/fileParser.test.ts`)
- Document domain logic and seed validation (`src/tests/documentLogic.test.ts`)

---

## Tech Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Editor Engine**: TipTap Core & Extensions
- **Database & ORM**: SQLite with Prisma ORM
- **Parsers**: Mammoth (.docx), Marked (.md), Turndown (HTML -> MD)
- **Styling**: CSS Design System with Dark/Light mode tokens
- **Testing**: Vitest
