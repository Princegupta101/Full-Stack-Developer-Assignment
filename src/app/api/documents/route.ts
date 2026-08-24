import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserDocumentRole } from '@/lib/permissions';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const filter = searchParams.get('filter') || 'all'; // 'all' | 'owned' | 'shared' | 'starred'
    const query = searchParams.get('q') || '';

    // Fetch documents
    const allDocs = await prisma.document.findMany({
      where: {
        isArchived: false,
        ...(query
          ? {
              OR: [
                { title: { contains: query } },
                { contentHtml: { contains: query } },
              ],
            }
          : {}),
      },
      include: {
        owner: true,
        collaborators: {
          include: {
            user: true,
          },
        },
        _count: {
          select: {
            comments: true,
            versions: true,
            attachments: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Map each document with the current user's role and filter accordingly
    const documents = allDocs
      .map((doc) => {
        const userRole = getUserDocumentRole(doc, userId);
        return {
          ...doc,
          userRole,
        };
      })
      .filter((doc) => {
        // Accessibility check: user must be owner, collaborator, or doc is public
        if (doc.userRole === 'none') {
          return false;
        }

        if (filter === 'owned') {
          return doc.ownerId === userId;
        }
        if (filter === 'shared') {
          return doc.ownerId !== userId;
        }
        if (filter === 'starred') {
          return doc.isStarred;
        }
        return true;
      });

    return NextResponse.json({ success: true, documents });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch documents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title = 'Untitled Document', contentHtml = '<p>Start typing...</p>', contentJson = '{}', ownerId } = body;

    if (!ownerId) {
      return NextResponse.json({ success: false, error: 'ownerId is required' }, { status: 400 });
    }

    const document = await prisma.document.create({
      data: {
        title,
        contentHtml,
        contentJson: typeof contentJson === 'string' ? contentJson : JSON.stringify(contentJson),
        ownerId,
        versions: {
          create: {
            title,
            contentHtml,
            contentJson: typeof contentJson === 'string' ? contentJson : JSON.stringify(contentJson),
            versionNumber: 1,
            summary: 'Initial document created',
            createdById: ownerId,
          },
        },
      },
      include: {
        owner: true,
        collaborators: {
          include: {
            user: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, document }, { status: 201 });
  } catch (error) {
    console.error('Error creating document:', error);
    return NextResponse.json({ success: false, error: 'Failed to create document' }, { status: 500 });
  }
}
