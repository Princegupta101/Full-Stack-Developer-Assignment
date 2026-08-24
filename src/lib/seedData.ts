export interface SeedUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
}

export const SEEDED_USERS: SeedUser[] = [
  {
    id: 'user-prince',
    name: 'Prince Gupta',
    email: 'pgupta28349@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    role: 'Candidate (Primary Owner)',
  },
  {
    id: 'user-sarah',
    name: 'Sarah Connor',
    email: 'sarah@ajaia.internal',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    role: 'Product Lead',
  },
  {
    id: 'user-alex',
    name: 'Alex Rivera',
    email: 'alex@ajaia.internal',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    role: 'Senior Staff Engineer',
  },
  {
    id: 'user-reviewer',
    name: 'Ajaia Assessment Reviewer',
    email: 'reviewer@ajaia.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    role: 'Hiring Reviewer',
  },
];

export interface DocTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  contentHtml: string;
}

export const DOCUMENT_TEMPLATES: DocTemplate[] = [
  {
    id: 'template-prd',
    title: 'Product Requirements Document (PRD)',
    description: 'Structured framework for scoping AI and productivity features',
    category: 'Product',
    icon: 'FileSpreadsheet',
    contentHtml: `
      <h1>Product Requirements Document: AI Document Assistant</h1>
      <p><strong>Author:</strong> Prince Gupta | <strong>Status:</strong> Draft | <strong>Target Release:</strong> Q3 2026</p>
      <hr/>
      <h2>1. Executive Summary</h2>
      <p>Ajaia Docs is a high-speed collaborative document editor with AI native features designed to eliminate friction in knowledge capture and cross-team sharing.</p>
      <h2>2. Core Problem & Objectives</h2>
      <ul>
        <li><strong>Friction in text formatting:</strong> Users waste time manually structuring content.</li>
        <li><strong>Siloed File Formats:</strong> Need seamless ingestion of Markdown and Word (.docx) formats.</li>
        <li><strong>Frictionless Collaboration:</strong> Rapid sharing with clear role-based access controls.</li>
      </ul>
      <h2>3. Key User Personas</h2>
      <ol>
        <li><strong>Product Managers:</strong> Writing PRDs, user stories, and acceptance criteria.</li>
        <li><strong>Engineers:</strong> Documenting architecture, APIs, and design RFCs.</li>
        <li><strong>Team Leads:</strong> Reviewing deliverables, adding inline comments, and tracking revisions.</li>
      </ol>
      <h2>4. Non-Functional Requirements</h2>
      <blockquote>High performance, instant local persistence with SQLite, and zero data loss on network disruptions.</blockquote>
    `,
  },
  {
    id: 'template-meeting-notes',
    title: 'Executive Meeting Notes',
    description: 'Track agenda items, key takeaways, and assign action items',
    category: 'Operations',
    icon: 'Users',
    contentHtml: `
      <h1>Sprint Planning & Strategy Sync</h1>
      <p><strong>Date:</strong> August 24, 2026 | <strong>Attendees:</strong> Prince Gupta, Sarah Connor, Alex Rivera</p>
      <hr/>
      <h2>Agenda Topics</h2>
      <ul>
        <li>Q3 Architecture Strategy and Real-time Persistence</li>
        <li>TipTap Rich Text formatting and file conversion pipeline</li>
        <li>Access Control & Sharing flow design review</li>
      </ul>
      <h2>Key Decisions</h2>
      <p>Approved the Next.js full-stack approach with SQLite persistence for reliable offline-capable performance.</p>
      <h2>Action Items</h2>
      <ul data-type="taskList">
        <li data-type="taskItem" data-checked="true"><p>Set up Next.js 14 and TipTap editor core</p></li>
        <li data-type="taskItem" data-checked="true"><p>Implement Docx & Markdown parsers</p></li>
        <li data-type="taskItem" data-checked="false"><p>Complete sharing permissions verification</p></li>
        <li data-type="taskItem" data-checked="false"><p>Run automated Vitest test suite</p></li>
      </ul>
    `,
  },
  {
    id: 'template-tech-design',
    title: 'Technical Design RFC',
    description: 'Deep-dive architectural specification for engineering teams',
    category: 'Engineering',
    icon: 'Cpu',
    contentHtml: `
      <h1>RFC: High-Performance Collaborative State Synchronization</h1>
      <p><strong>Proposer:</strong> Prince Gupta | <strong>Reviewers:</strong> Alex Rivera, Engineering Team</p>
      <hr/>
      <h2>1. Context & Motivation</h2>
      <p>Modern documents require optimistic UI updates combined with resilient database synchronization and granular role enforcement.</p>
      <h2>2. Architecture Overview</h2>
      <pre><code>[Client Browser] <---> [Next.js App Router API] <---> [Prisma ORM] <---> [SQLite DB]
       | (Optimistic UI)             | (Role Validation)
       v                             v
[TipTap Editor State]       [Auto Version Snapshots]</code></pre>
      <h2>3. Tradeoffs & Alternatives Considered</h2>
      <p>We chose SQLite via Prisma for zero-latency local development with schema guarantees, backed by a clean REST API.</p>
    `,
  },
];
