# Assessment Submission — Ajaia LLC

**Candidate:** Prince Gupta (`pgupta28349@gmail.com`)
**Assignment:** Ajaia LLC — AI-Native Full Stack Developer Assignment
**Project:** Ajaia Docs — Collaborative Document Editor
**Submission Date:** August 24, 2026

---

## 1. Executive Summary

Ajaia Docs is a lightweight collaborative document editor inspired by Google Docs, built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **TipTap**, and **SQLite via Prisma ORM**.

The implementation prioritizes the core assignment requirements: document creation and editing, persistence, file import, sharing and permissions, clear usability, automated testing, and a deployable reviewer-friendly experience.

---

## 2. Core Capabilities Implemented

### Document Creation and Rich-Text Editing

* Create, rename, edit, save, and reopen documents.
* Rich-text formatting including:

  * Headings (H1, H2, H3)
  * Bold, italic, underline, strikethrough
  * Text color and highlight
  * Bulleted and numbered lists
  * Interactive task lists
  * Blockquotes and code blocks
  * Horizontal rules
  * Tables with row and column controls
* Contextual TipTap bubble toolbar for selected text.
* Live word count, character count, and estimated reading time.
* Debounced autosave with visible `Saving...` and `Saved` states.

### File Upload and Import

Supported file types:

* `.docx` — converted to editable HTML using `mammoth`
* `.md` — parsed using `marked`, including H1 title extraction
* `.txt` — converted into editable paragraph content

Imported files become normal editable documents inside the application.

### Export

Documents can be exported as:

* Markdown (`.md`)
* HTML (`.html`)
* Plain text (`.txt`)
* Print / Save as PDF through the browser print flow

### Sharing and Role-Based Access Control

Supported roles:

* **Owner** — full document control, including sharing and deletion
* **Editor** — can edit content, work with comments, and create version snapshots
* **Viewer** — read-only access

Additional sharing behavior:

* Restricted or public link access
* Public role configuration
* Visible distinction between owned and shared documents
* Seeded user switcher for quickly testing multiple access levels

---

## 3. Seeded Reviewer Accounts

Reviewers can switch users directly from the user menu in the top-right corner.

| Name                    | Email                   | Demo Role            |
| ----------------------- | ----------------------- | -------------------- |
| **Prince Gupta**        | `pgupta28349@gmail.com` | Owner of sample PRD  |
| **Sarah Connor**        | `sarah@ajaia.internal`  | Editor on sample PRD |
| **Alex Rivera**         | `alex@ajaia.internal`   | Viewer on sample PRD |
| **Assessment Reviewer** | `reviewer@ajaia.com`    | Reviewer account     |

Authentication is intentionally simulated with seeded users to keep the assignment focused on sharing and authorization behavior rather than OAuth implementation.

---

## 4. Persistence

The application uses **Prisma ORM with SQLite**.

Persisted entities include:

* Users
* Documents
* Document collaborators
* Version snapshots
* Comments
* Attachments

Document content and sharing data remain available after refresh.

---

## 5. Stretch Features

After completing the core assignment scope, I added several small enhancements:

### Version History

* Create named snapshots
* View chronological revisions
* Preview previous content
* Restore an earlier version

### Comments

* Add document comments
* View author information
* Mark comments as resolved
* Delete comments

### Theme Support

* Light mode
* Dark mode
* Shared design tokens through Tailwind CSS

---

## 6. Local Setup

```bash
# Install dependencies
npm install

# Apply Prisma schema
npm run db:push

# Seed reviewer accounts and sample documents
npm run db:seed

# Start development server
npm run dev
```

Open:

`http://localhost:3000`

Run tests:

```bash
npm test
```

---

## 7. Automated Testing

The project includes **13 passing Vitest tests**.

### `src/tests/permissions.test.ts`

6 tests covering:

* Owner permissions
* Editor permissions
* Viewer permissions
* Public access behavior

### `src/tests/fileParser.test.ts`

5 tests covering:

* DOCX parsing
* Markdown parsing
* Plain-text parsing
* File conversion behavior

### `src/tests/documentLogic.test.ts`

2 tests covering:

* Seed data integrity
* Document template logic

---

## 8. What Works End-to-End

The following flows are implemented and working:

* Document creation
* Document renaming
* Rich-text editing
* Autosave and persistence
* Reopening documents after refresh
* `.docx`, `.md`, and `.txt` imports
* Owner / Editor / Viewer permissions
* Owned and shared document views
* Public link sharing
* Version snapshots and restore
* Comments and resolution
* Markdown, HTML, text, and browser PDF export

---

## 9. Intentional Scope Cuts

Real-time simultaneous editing using WebSockets, CRDTs, or Yjs was intentionally not implemented.

Within the assignment timebox, I prioritized reliable document persistence, file ingestion, sharing, permissions, and a coherent editing experience over adding partially reliable multiplayer synchronization.

The current implementation uses debounced persistence and explicit version snapshots instead.

---

## 10. What I Would Build Next With Another 2–4 Hours

1. **Real-time multiplayer presence**

   * Yjs-based synchronization
   * Presence indicators
   * Multi-user cursors

2. **AI-native editor actions**

   * `/ai summarize`
   * `/ai rewrite`
   * `/ai action-items`

3. **Document search**

   * SQLite FTS5 full-text indexing across titles and document content

---

## 11. Submission Contents

This submission includes:

* Source code
* `README.md`
* `ARCHITECTURE.md`
* `AI_WORKFLOW.md`
* `SUBMISSION.md`
* Automated tests
* Seeded reviewer accounts
* Live deployment
* Walkthrough video
* Screenshots / demo media where applicable

---

## 12. Live Deployment

**Application URL:** `[Paste deployment URL here]`

---

## 13. Walkthrough Video

**Video URL:** `[Paste Loom / YouTube / Google Drive link here]`

---

## 14. Reviewer Notes

No paid dependency or service is required to evaluate the application.

For the fastest review flow:

1. Open the live deployment.
2. Start as **Prince Gupta**.
3. Open the sample PRD.
4. Edit and confirm autosave.
5. Open Share and inspect collaborators.
6. Switch to **Alex Rivera** to verify read-only access.
7. Switch back to **Prince Gupta** or **Sarah Connor** to verify edit access.
8. Open version history to preview and restore a snapshot.
