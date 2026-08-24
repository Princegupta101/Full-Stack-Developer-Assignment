import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserDocumentRole, canView, canEdit } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const attachments = await prisma.attachment.findMany({
      where: { documentId: id },
      orderBy: { createdAt: 'desc' },
      include: { uploadedBy: true },
    });
    return NextResponse.json({ success: true, attachments });
  } catch (error) {
    console.error('Error fetching attachments:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch attachments' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { userId, fileName, fileType, fileSize, fileData } = body;

    if (!userId || !fileName || !fileData) {
      return NextResponse.json({ success: false, error: 'Missing required attachment fields' }, { status: 400 });
    }

    const document = await prisma.document.findUnique({
      where: { id },
      include: { collaborators: true },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, userId);
    if (!canEdit(userRole)) {
      return NextResponse.json({ success: false, error: 'Access denied: You need edit permissions to add attachments.' }, { status: 403 });
    }

    const attachment = await prisma.attachment.create({
      data: {
        documentId: id,
        fileName,
        fileType: fileType || 'application/octet-stream',
        fileSize: fileSize || fileData.length,
        fileData,
        uploadedById: userId,
      },
      include: {
        uploadedBy: true,
      },
    });

    return NextResponse.json({ success: true, attachment }, { status: 201 });
  } catch (error) {
    console.error('Error creating attachment:', error);
    return NextResponse.json({ success: false, error: 'Failed to save attachment' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);
    const attachmentId = searchParams.get('attachmentId');
    const userId = searchParams.get('userId');

    if (!attachmentId) {
      return NextResponse.json({ success: false, error: 'attachmentId is required' }, { status: 400 });
    }

    const document = await prisma.document.findUnique({
      where: { id },
      include: { collaborators: true },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, userId);
    if (!canEdit(userRole)) {
      return NextResponse.json({ success: false, error: 'Access denied: You need edit permissions to remove attachments.' }, { status: 403 });
    }

    await prisma.attachment.delete({
      where: { id: attachmentId },
    });

    return NextResponse.json({ success: true, message: 'Attachment deleted successfully' });
  } catch (error) {
    console.error('Error deleting attachment:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete attachment' }, { status: 500 });
  }
}
