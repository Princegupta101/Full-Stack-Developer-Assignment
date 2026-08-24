# AI-Native Workflow Note

**Candidate:** Prince Gupta (`pgupta28349@gmail.com`)
**Assignment:** Ajaia LLC — AI-Native Full Stack Developer Assignment
**Project:** Ajaia Docs — Collaborative Document Editor

---

## 1. AI Tools Utilized

* **Antigravity / Gemini 3.7 Flash** — Used for rapid full-stack scaffolding, architecture exploration, Prisma schema iteration, debugging support, and test-case generation.
* **Claude Opus 4.6** — Used primarily for UI/UX iteration, layout refinement, component organization, interaction feedback, and improving the visual consistency of the document editor experience.
* **TypeScript tooling / Next.js compiler** — Used continuously for static type validation across frontend, API routes, and shared data structures.
* **Vitest** — Used for automated testing and regression verification.

Tailwind CSS, PostCSS, Prisma, TipTap, and related libraries were implementation technologies rather than AI tools.

---

## 2. Where AI Materially Sped Up Development

1. **TipTap Rich-Text Editor Configuration**
   AI accelerated the setup and integration of editor capabilities including headings, bold, italic, underline, lists, task lists, highlights, tables, and contextual formatting controls.

2. **UI and Interaction Design**
   Claude Opus 4.6 helped iterate on dashboard layout, document navigation, editor spacing, toolbar organization, sharing states, empty states, and responsive behavior. I reviewed and adjusted the generated suggestions to keep the interface consistent and practical within the assignment scope.

3. **File Conversion Pipelines**
   AI helped quickly assemble and validate the integration of:

   * `mammoth` for `.docx` → HTML conversion
   * `marked` for Markdown parsing and title extraction
   * `turndown` for HTML → Markdown export

4. **Database Schema Design**
   AI helped explore relationships between `User`, `Document`, `DocumentCollaborator`, `DocumentVersion`, `Comment`, and `Attachment`, after which I simplified and adjusted the schema based on the actual product requirements.

5. **Permission Testing**
   AI accelerated creation of a test matrix covering Owner, Editor, Viewer, and Public access scenarios.

---

## 3. AI-Generated Output Changed or Rejected

* **Prisma Version Compatibility**
  An initial implementation used Prisma 7 assumptions that conflicted with the chosen local database configuration. I changed the setup and pinned Prisma 5 for a more predictable development workflow.

* **Tailwind Configuration**
  AI initially suggested newer Tailwind conventions that did not match the project configuration. I adapted the PostCSS and Tailwind setup to a stable Next.js-compatible configuration.

* **DOM Variable Shadowing**
  I identified and fixed a case where a `document` prop shadowed `window.document` during export handling.

* **Over-complex Architecture Suggestions**
  Some AI suggestions added unnecessary abstraction for a timed assignment. I rejected these in favor of simpler route handlers, smaller reusable components, and direct permission checks.

* **Generated Type Assertions**
  I removed unnecessary assertions where TypeScript narrowing already guaranteed the type.

* **UI Suggestions**
  Not every UI suggestion from Claude was retained. Some layouts added visual complexity without improving the main editing workflow, so I simplified them to keep document creation, editing, and sharing immediately understandable.

* **Comments and Naming**
  I removed verbose or robotic generated comments and renamed functions/components where necessary so the final codebase remained concise and readable.

---

## 4. Correctness, Reliability, and UX Verification

* **Automated Testing**
  13 unit and integration tests pass successfully across permission guards, document state logic, and file-conversion behavior.

* **Type Safety**
  The application completes a full Next.js production build with no TypeScript compilation failures.

* **Manual End-to-End Verification**

  * Create a document
  * Rename and edit document content
  * Apply rich-text formatting
  * Persist and reopen documents
  * Share documents between seeded users
  * Verify Owner, Editor, and Viewer behavior
  * Import `.docx` and `.md` files into editable documents
  * Create document version snapshots
  * Restore a previous version
  * Verify responsive editor and dashboard behavior

* **Seeded Sharing Flow**
  Sharing was manually tested using:

  * `Prince Gupta` — Owner
  * `Sarah Connor` — Editor
  * `Alex Rivera` — Viewer

---

## 5. How I Used AI Responsibly

I used AI primarily to accelerate implementation, explore alternatives, generate repetitive scaffolding, and identify edge cases.

I did not treat generated code as automatically correct. I reviewed changes against the product requirements, compiled the application, ran automated tests, manually exercised important flows, and removed unnecessary complexity where AI-generated suggestions were not appropriate for the timeboxed assignment.

The final architecture, prioritization decisions, scope cuts, debugging decisions, and implementation tradeoffs were made based on my own judgment.
