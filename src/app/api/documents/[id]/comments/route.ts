import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserDocumentRole, canView } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const comments = await prisma.comment.findMany({
      where: { documentId: id },
      orderBy: { createdAt: 'asc' },
      include: { user: true },
    });
    return NextResponse.json({ success: true, comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { userId, content } = body;

    if (!userId || !content?.trim()) {
      return NextResponse.json({ success: false, error: 'userId and content are required' }, { status: 400 });
    }

    const document = await prisma.document.findUnique({
      where: { id },
      include: { collaborators: true },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, userId);
    if (!canView(userRole)) {
      return NextResponse.json({ success: false, error: 'Access denied: You cannot comment on this document.' }, { status: 403 });
    }

    const comment = await prisma.comment.create({
      data: {
        documentId: id,
        userId,
        content: content.trim(),
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json({ success: true, comment }, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ success: false, error: 'Failed to create comment' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { commentId, isResolved, action } = body;

    if (!commentId) {
      return NextResponse.json({ success: false, error: 'commentId is required' }, { status: 400 });
    }

    if (action === 'delete') {
      await prisma.comment.delete({
        where: { id: commentId },
      });
      return NextResponse.json({ success: true, message: 'Comment deleted' });
    }

    const updatedComment = await prisma.comment.update({
      where: { id: commentId },
      data: {
        isResolved: isResolved !== undefined ? isResolved : undefined,
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json({ success: true, comment: updatedComment });
  } catch (error) {
    console.error('Error updating comment:', error);
    return NextResponse.json({ success: false, error: 'Failed to update comment' }, { status: 500 });
  }
}
