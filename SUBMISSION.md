# Ajaia LLC — AI-Native Full Stack Developer Assignment

**Candidate:** Prince Gupta
**Email:** `pgupta28349@gmail.com`
**Project:** Ajaia Docs — Collaborative Document Editor
**Submission Date:** August 24, 2026

---

## 1. Submission Links

### Google Drive Submission Folder

**Google Drive:**
`https://drive.google.com/drive/folders/1pr2PXdw895J_mWCuNiympqI2KBdxIACn?usp=sharing`

### Live Application

https://ajaia-docs-lake-one.vercel.app/

### GitHub Repository

https://github.com/Princegupta101/Full-Stack-Developer-Assignment

### Walkthrough Video

https://www.loom.com/share/e922eb24088a43058707be5eda258fee

---

## 2. Project Overview

Ajaia Docs is a lightweight collaborative document editor inspired by Google Docs.

It was built using:

* Next.js 14 with App Router
* TypeScript
* Tailwind CSS
* TipTap rich-text editor
* Prisma ORM
* SQLite
* Vitest

Within the assessment timebox, I prioritized reliable document creation and editing, persistence, file import, sharing, role-based access control, usability, testing, and clear reviewer workflows.

---

## 3. Core Features Implemented

### Document Creation and Editing

Users can:

* Create documents
* Rename documents
* Edit document content
* Save and reopen documents
* Search documents
* Star documents
* Delete documents

The TipTap editor supports:

* H1, H2, and H3 headings
* Bold
* Italic
* Underline
* Strikethrough
* Text color
* Highlighting
* Bulleted lists
* Numbered lists
* Task lists
* Blockquotes
* Code blocks
* Horizontal rules
* Tables
* Image insertion

The editor also provides:

* Contextual selection toolbar
* Word count
* Character count
* Estimated reading time
* Debounced autosave
* Visible saving state

---

## 4. File Import

Supported file types:

* `.docx`
* `.md`
* `.txt`

Implementation:

* DOCX files are converted to editable HTML using `mammoth`.
* Markdown is parsed using `marked`.
* Plain-text files are converted into editable paragraph content.

Imported content becomes a normal editable document inside Ajaia Docs.

---

## 5. Document Export

Documents can be exported as:

* Markdown (`.md`)
* HTML (`.html`)
* Plain text (`.txt`)
* PDF through the browser Print / Save as PDF flow

---

## 6. Sharing and Access Control

Ajaia Docs implements a lightweight role-based sharing model.

### Owner

Can:

* Edit documents
* Rename documents
* Delete documents
* Manage collaborators
* Change sharing settings
* Create and restore versions
* Manage comments

### Editor

Can:

* View documents
* Edit document content
* Work with comments
* Create version snapshots

### Viewer

Can:

* View shared documents
* Access document content in read-only mode

Editing controls are disabled for viewers.

### Sharing

The application supports:

* Restricted access
* Public link access
* Owner / Editor / Viewer roles
* Owned document views
* Shared-with-me views

---

## 7. Seeded Reviewer Accounts

Authentication is intentionally simulated through seeded accounts so reviewers can quickly test access-control behavior without requiring OAuth or account creation.

| User                | Email                   | Example Access   |
| ------------------- | ----------------------- | ---------------- |
| Prince Gupta        | `pgupta28349@gmail.com` | Owner            |
| Sarah Connor        | `sarah@ajaia.internal`  | Editor           |
| Alex Rivera         | `alex@ajaia.internal`   | Viewer           |
| Assessment Reviewer | `reviewer@ajaia.com`    | Reviewer account |

Users can be switched directly from the application header.

---

## 8. Persistence

The application uses Prisma ORM with SQLite.

Persisted entities include:

* Users
* Documents
* Document collaborators
* Version snapshots
* Comments
* Attachments

Document state and sharing information are stored through the persistence layer so documents can be reopened with their formatting and access configuration preserved.

---

## 9. Additional / Stretch Features

After completing the core assignment functionality, I implemented several scoped enhancements.

### Version History

* Create named snapshots
* View chronological revisions
* Preview previous versions
* Restore previous document content

### Comments

* Add comments
* Display comment authors
* Resolve comments
* Delete comments
* Filter comment state

### Templates

Starter document templates include examples such as:

* Product PRD
* Meeting Notes
* Technical RFC

Templates can be used to quickly create editable documents.

### Theme Support

* Light mode
* Dark mode

---

## 10. Automated Tests

The project includes **13 passing Vitest tests**.

### `src/tests/permissions.test.ts`

6 tests covering permission behavior for:

* Owner
* Editor
* Viewer
* Public access

### `src/tests/fileParser.test.ts`

5 tests covering:

* DOCX parsing
* Markdown parsing
* Plain-text parsing
* Conversion utilities

### `src/tests/documentLogic.test.ts`

2 tests covering:

* Seed data integrity
* Document template logic

Run tests with:

```bash
npm test
```

---

## 11. Local Setup

### Requirements

* Node.js
* npm

### Install Dependencies

```bash
npm install
```

### Initialize Database

```bash
npm run db:push
```

### Seed Demo Data

```bash
npm run db:seed
```

### Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### Run Tests

```bash
npm test
```

---

## 12. What Works End-to-End

The following workflows have been implemented:

* Document creation
* Document renaming
* Rich-text editing
* Autosave
* Reopening persisted documents
* Document search
* Document starring
* DOCX import
* Markdown import
* Plain-text import
* Owner / Editor / Viewer permissions
* Shared document access
* Public sharing controls
* Version snapshots
* Version preview
* Version restoration
* Comments
* Comment resolution
* Markdown export
* HTML export
* Plain-text export
* Browser PDF export
* Light and dark themes

---

## 13. Intentional Scope Cuts

Real-time simultaneous multiplayer editing using WebSockets, CRDTs, or Yjs was intentionally not implemented within the assessment timebox.

Reliable collaborative synchronization requires careful handling of:

* Concurrent edits
* Conflict resolution
* Presence state
* Connection lifecycle
* Recovery behavior

Rather than implementing a partially reliable multiplayer system, I prioritized:

* Reliable document editing
* Persistence
* Sharing
* Access control
* File import
* Version history
* Testing
* Reviewer usability

The current implementation uses debounced persistence and explicit version snapshots.

---

## 14. What I Would Build Next With Another 2–4 Hours

### Real-Time Collaboration

* Yjs document synchronization
* WebSocket provider
* Presence indicators
* Multi-user cursors
* Conflict-safe collaborative editing

### AI-Native Editor Actions

Potential commands:

* `/ai summarize`
* `/ai rewrite`
* `/ai action-items`

### Full-Text Search

Add SQLite FTS5 indexing across:

* Document titles
* Rich-text document content

---

## 15. AI-Native Workflow

I used AI as an engineering accelerator rather than treating generated code as automatically correct.

### Tools Used

**Gemini through Antigravity**

Primarily used for:

* Initial scaffolding
* Architecture exploration
* Prisma schema exploration
* Debugging support
* Repetitive implementation tasks
* Test-case generation

**Claude Opus 4.6**

Primarily used for:

* UI/UX iteration
* Layout refinement
* Interaction design
* Component organization
* Visual consistency

### AI Output I Changed or Rejected

Examples include:

* Rejecting unnecessarily complex abstractions for a timeboxed project
* Adjusting Prisma version assumptions
* Correcting Tailwind/PostCSS compatibility assumptions
* Removing redundant TypeScript assertions
* Fixing a `document` variable shadowing issue during export logic
* Simplifying UI suggestions that added complexity without improving the core workflow
* Removing verbose or robotic generated comments

### Verification

AI-generated implementation was reviewed through:

* TypeScript checking
* Production builds
* Automated Vitest tests
* Manual end-to-end testing
* Permission testing across seeded users
* File-import testing
* Document persistence testing
* UI and interaction review

Architecture decisions, prioritization, scope cuts, debugging decisions, and final implementation choices were made based on my own engineering judgment.

---

## 16. Repository Contents

The submission includes:

* Source code
* `README.md`
* `ARCHITECTURE.md`
* `AI_WORKFLOW.md`
* `SUBMISSION.md`
* Automated tests
* Seeded reviewer accounts
* Deployment information
* Walkthrough video
* Supporting screenshots/demo assets where applicable

---

## 17. Recommended Reviewer Flow

For the quickest evaluation:

1. Open the live application:
   https://ajaia-docs-lake-one.vercel.app/

2. Start as **Prince Gupta**.

3. Open the sample PRD.

4. Edit and format document content.

5. Confirm the autosave state.

6. Open **Share** and inspect collaborators.

7. Switch to **Alex Rivera**.

8. Open the shared PRD and verify read-only behavior.

9. Switch to **Sarah Connor** or **Prince Gupta** to verify editing access.

10. Open version history.

11. Preview and restore a snapshot.

12. Import a `.docx`, `.md`, or `.txt` file.

13. Review comments and export options.

---

## 18. Walkthrough Video

https://www.loom.com/share/e922eb24088a43058707be5eda258fee

---

Thank you for reviewing my submission.
