import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SEEDED_USERS = [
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

async function main() {
  console.log('🌱 Seeding Ajaia Docs database...');

  // 1. Create or upsert users
  for (const user of SEEDED_USERS) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: user,
      create: user,
    });
    console.log(`✓ User seeded: ${user.name} (${user.email})`);
  }

  // 2. Clear existing sample documents to prevent duplication
  const existingDocs = await prisma.document.findMany();
  if (existingDocs.length === 0) {
    // Document 1: Owned by Prince Gupta (PRD)
    const doc1 = await prisma.document.create({
      data: {
        id: 'doc-prince-prd',
        title: 'Ajaia AI Productivity Engine - PRD',
        contentHtml: `
          <h1>Ajaia AI Productivity Engine - Product Requirements</h1>
          <p><strong>Owner:</strong> Prince Gupta | <strong>Status:</strong> Active Draft</p>
          <hr/>
          <h2>1. Executive Summary</h2>
          <p>Ajaia Docs is a high-speed collaborative document editor designed to give teams frictionless document editing, file ingestion (.docx, .md, .txt), and intuitive sharing controls.</p>
          <h2>2. Key Deliverables</h2>
          <ul data-type="taskList">
            <li data-type="taskItem" data-checked="true"><p>Rich text editor with TipTap engine</p></li>
            <li data-type="taskItem" data-checked="true"><p>Multi-file format importer (.docx, .md, .txt)</p></li>
            <li data-type="taskItem" data-checked="true"><p>RBAC Sharing Model with Editor & Viewer roles</p></li>
            <li data-type="taskItem" data-checked="true"><p>Snapshot Version History & Restores</p></li>
          </ul>
          <blockquote>"Simplicity in creation, power in collaboration."</blockquote>
        `,
        ownerId: 'user-prince',
        isStarred: true,
        isPublic: false,
        collaborators: {
          create: [
            { userId: 'user-sarah', role: 'editor' },
            { userId: 'user-reviewer', role: 'editor' },
          ],
        },
        comments: {
          create: [
            {
              userId: 'user-sarah',
              content: 'The PRD looks sharp! Excited to see the file upload pipeline in action.',
              isResolved: false,
            },
          ],
        },
        versions: {
          create: [
            {
              title: 'Ajaia AI Productivity Engine - PRD (Initial Draft)',
              contentHtml: '<h1>Ajaia AI Productivity Engine</h1><p>Initial draft notes...</p>',
              contentJson: '{}',
              versionNumber: 1,
              summary: 'Initial draft created',
              createdById: 'user-prince',
            },
          ],
        },
      },
    });
    console.log(`✓ Seeded Document: ${doc1.title}`);

    // Document 2: Owned by Sarah Connor, shared with Prince Gupta as Editor
    const doc2 = await prisma.document.create({
      data: {
        id: 'doc-sarah-roadmap',
        title: 'Q3 Product Roadmap & Feature Specs',
        contentHtml: `
          <h1>Q3 Product Roadmap & Strategy</h1>
          <p><strong>Owner:</strong> Sarah Connor | <strong>Collaborator:</strong> Prince Gupta (Editor)</p>
          <hr/>
          <h2>Product Milestones</h2>
          <p>We are targeting key product milestones to empower cross-functional teams with AI-assisted authoring.</p>
          <h3>Core Focus Areas</h3>
          <ol>
            <li><strong>Intelligent Formatting:</strong> Instant styling using markdown shortcuts and slash commands.</li>
            <li><strong>Interoperability:</strong> Seamless import/export with Microsoft Word and Markdown.</li>
            <li><strong>Permission Security:</strong> Controlled sharing with viewers unable to mutate content.</li>
          </ol>
        `,
        ownerId: 'user-sarah',
        isStarred: false,
        isPublic: true,
        publicRole: 'viewer',
        collaborators: {
          create: [
            { userId: 'user-prince', role: 'editor' },
            { userId: 'user-alex', role: 'viewer' },
          ],
        },
      },
    });
    console.log(`✓ Seeded Document: ${doc2.title}`);

    // Document 3: Owned by Alex Rivera, shared with Prince Gupta as Viewer (Read-only demo)
    const doc3 = await prisma.document.create({
      data: {
        id: 'doc-alex-guidelines',
        title: 'Engineering Best Practices & Style Guide',
        contentHtml: `
          <h1>Engineering Guidelines & Design Standards</h1>
          <p><strong>Owner:</strong> Alex Rivera | <strong>Access for Prince:</strong> Viewer (Read-Only)</p>
          <hr/>
          <h2>Architecture Principles</h2>
          <p>All modules should prioritize type safety, modular component separation, and predictable state synchronization.</p>
          <pre><code>// Clean permission helper example
export function canUserEdit(role: UserRole): boolean {
  return role === 'owner' || role === 'editor';
}</code></pre>
          <p><em>Note: This document is shared with you as a Viewer to test read-only safeguards.</em></p>
        `,
        ownerId: 'user-alex',
        isStarred: true,
        isPublic: false,
        collaborators: {
          create: [
            { userId: 'user-prince', role: 'viewer' },
            { userId: 'user-reviewer', role: 'viewer' },
          ],
        },
      },
    });
    console.log(`✓ Seeded Document: ${doc3.title}`);
  }

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
