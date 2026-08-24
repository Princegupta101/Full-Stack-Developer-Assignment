import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getUserDocumentRole, canManageSharing } from '@/lib/permissions';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { currentUserId, email, targetUserId, role = 'editor' } = body;

    const document = await prisma.document.findUnique({
      where: { id },
      include: { collaborators: true },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, currentUserId);
    if (!canManageSharing(userRole)) {
      return NextResponse.json({ success: false, error: 'Only the document owner can manage collaborators.' }, { status: 403 });
    }

    // Find the target user by targetUserId or email
    let userToShareWith = null;
    if (targetUserId) {
      userToShareWith = await prisma.user.findUnique({ where: { id: targetUserId } });
    } else if (email) {
      userToShareWith = await prisma.user.findUnique({ where: { email } });
    }

    if (!userToShareWith) {
      return NextResponse.json({ success: false, error: 'User not found with the provided email or ID.' }, { status: 404 });
    }

    if (userToShareWith.id === document.ownerId) {
      return NextResponse.json({ success: false, error: 'Cannot add the document owner as a collaborator.' }, { status: 400 });
    }

    // Upsert the collaborator record
    const collaborator = await prisma.documentCollaborator.upsert({
      where: {
        documentId_userId: {
          documentId: id,
          userId: userToShareWith.id,
        },
      },
      update: {
        role: role === 'viewer' ? 'viewer' : 'editor',
      },
      create: {
        documentId: id,
        userId: userToShareWith.id,
        role: role === 'viewer' ? 'viewer' : 'editor',
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json({ success: true, collaborator });
  } catch (error) {
    console.error('Error updating collaborators:', error);
    return NextResponse.json({ success: false, error: 'Failed to update collaborator' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);
    const currentUserId = searchParams.get('currentUserId');
    const targetUserId = searchParams.get('targetUserId');

    if (!targetUserId) {
      return NextResponse.json({ success: false, error: 'targetUserId is required' }, { status: 400 });
    }

    const document = await prisma.document.findUnique({
      where: { id },
      include: { collaborators: true },
    });

    if (!document) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    const userRole = getUserDocumentRole(document, currentUserId);
    if (!canManageSharing(userRole)) {
      return NextResponse.json({ success: false, error: 'Only the document owner can remove collaborators.' }, { status: 403 });
    }

    await prisma.documentCollaborator.deleteMany({
      where: {
        documentId: id,
        userId: targetUserId,
      },
    });

    return NextResponse.json({ success: true, message: 'Collaborator removed successfully' });
  } catch (error) {
    console.error('Error removing collaborator:', error);
    return NextResponse.json({ success: false, error: 'Failed to remove collaborator' }, { status: 500 });
  }
}
