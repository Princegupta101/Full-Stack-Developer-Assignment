import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserDocumentRole, canEdit } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const versions = await prisma.documentVersion.findMany({
      where: { documentId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: true,
      },
    });

    return NextResponse.json({ success: true, versions });
  } catch (error) {
    console.error('Error fetching versions:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch versions' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { action, userId, versionId, summary } = body;

    const document = await prisma.document.findUnique({
      where: { id },
      include: { collaborators: true },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, userId);
    if (!canEdit(userRole)) {
      return NextResponse.json({ success: false, error: 'Access denied: You need edit permissions to manage versions.' }, { status: 403 });
    }

    // Action: Restore version
    if (action === 'restore') {
      if (!versionId) {
        return NextResponse.json({ success: false, error: 'versionId is required for restore' }, { status: 400 });
      }

      const versionToRestore = await prisma.documentVersion.findUnique({
        where: { id: versionId },
      });

      if (!versionToRestore || versionToRestore.documentId !== id) {
        return NextResponse.json({ success: false, error: 'Version not found' }, { status: 404 });
      }

      // Update document content to this version
      const updatedDoc = await prisma.document.update({
        where: { id },
        data: {
          title: versionToRestore.title,
          contentHtml: versionToRestore.contentHtml,
          contentJson: versionToRestore.contentJson,
        },
      });

      // Create a snapshot recording the restoration
      const versionCount = await prisma.documentVersion.count({ where: { documentId: id } });
      await prisma.documentVersion.create({
        data: {
          documentId: id,
          title: versionToRestore.title,
          contentHtml: versionToRestore.contentHtml,
          contentJson: versionToRestore.contentJson,
          versionNumber: versionCount + 1,
          summary: `Restored from Version ${versionToRestore.versionNumber}`,
          createdById: userId,
        },
      });

      return NextResponse.json({ success: true, document: updatedDoc, message: `Restored to Version ${versionToRestore.versionNumber}` });
    }

    // Default Action: Create manual snapshot
    const versionCount = await prisma.documentVersion.count({ where: { documentId: id } });
    const newVersion = await prisma.documentVersion.create({
      data: {
        documentId: id,
        title: document.title,
        contentHtml: document.contentHtml,
        contentJson: document.contentJson,
        versionNumber: versionCount + 1,
        summary: summary || `Version ${versionCount + 1}`,
        createdById: userId,
      },
      include: {
        createdBy: true,
      },
    });

    return NextResponse.json({ success: true, version: newVersion }, { status: 201 });
  } catch (error) {
    console.error('Error handling version:', error);
    return NextResponse.json({ success: false, error: 'Failed to manage version' }, { status: 500 });
  }
}
