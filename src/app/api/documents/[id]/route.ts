import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserDocumentRole, canView, canEdit, canDelete } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        owner: true,
        collaborators: {
          include: {
            user: true,
          },
        },
        versions: {
          orderBy: { createdAt: 'desc' },
          include: {
            createdBy: true,
          },
        },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            user: true,
          },
        },
        attachments: {
          orderBy: { createdAt: 'desc' },
          include: {
            uploadedBy: true,
          },
        },
      },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, userId);

    if (!canView(userRole)) {
      return NextResponse.json({ success: false, error: 'Access denied: You do not have permission to view this document.' }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      document: {
        ...document,
        userRole,
      },
    });
  } catch (error) {
    console.error('Error fetching document:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch document' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { userId, title, contentHtml, contentJson, isStarred, isPublic, publicRole, createSnapshot, snapshotSummary } = body;

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        collaborators: true,
      },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, userId);

    // If updating content or title, user must have editor or owner role
    if (contentHtml !== undefined || title !== undefined) {
      if (!canEdit(userRole)) {
        return NextResponse.json({ success: false, error: 'Access denied: You have read-only access to this document.' }, { status: 403 });
      }
    }

    // If updating sharing/public settings, user must be owner
    if (isPublic !== undefined || publicRole !== undefined) {
      if (userRole !== 'owner') {
        return NextResponse.json({ success: false, error: 'Only the document owner can modify public sharing settings.' }, { status: 403 });
      }
    }

    const updateData: Record<string, any> = {};
    if (title !== undefined) updateData.title = title;
    if (contentHtml !== undefined) updateData.contentHtml = contentHtml;
    if (contentJson !== undefined) updateData.contentJson = typeof contentJson === 'string' ? contentJson : JSON.stringify(contentJson);
    if (isStarred !== undefined) updateData.isStarred = isStarred;
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (publicRole !== undefined) updateData.publicRole = publicRole;

    const updatedDocument = await prisma.document.update({
      where: { id },
      data: updateData,
      include: {
        owner: true,
        collaborators: {
          include: {
            user: true,
          },
        },
      },
    });

    // Optionally create a version snapshot if requested
    if (createSnapshot && userId) {
      const versionCount = await prisma.documentVersion.count({ where: { documentId: id } });
      await prisma.documentVersion.create({
        data: {
          documentId: id,
          title: updatedDocument.title,
          contentHtml: updatedDocument.contentHtml,
          contentJson: updatedDocument.contentJson,
          versionNumber: versionCount + 1,
          summary: snapshotSummary || `Version ${versionCount + 1}`,
          createdById: userId,
        },
      });
    }

    return NextResponse.json({
      success: true,
      document: {
        ...updatedDocument,
        userRole,
      },
    });
  } catch (error) {
    console.error('Error updating document:', error);
    return NextResponse.json({ success: false, error: 'Failed to update document' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    const document = await prisma.document.findUnique({
      where: { id },
      include: { collaborators: true },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, userId);

    if (!canDelete(userRole)) {
      return NextResponse.json({ success: false, error: 'Access denied: Only the document owner can delete this document.' }, { status: 403 });
    }

    await prisma.document.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Error deleting document:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete document' }, { status: 500 });
  }
}
