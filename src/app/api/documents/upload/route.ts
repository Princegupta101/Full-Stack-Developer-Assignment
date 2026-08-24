import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { parseDocx, parseMarkdown, parsePlainText } from '@/lib/fileParser';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const ownerId = (formData.get('ownerId') as string) || '';
    const action = (formData.get('action') as string) || 'create_doc'; // 'create_doc' | 'parse_only'

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const fileName = file.name;
    const extension = fileName.split('.').pop()?.toLowerCase();
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    let parseResult: { title: string; contentHtml: string; fileType: string };

    if (extension === 'docx') {
      const defaultTitle = fileName.replace(/\.docx$/i, '');
      parseResult = await parseDocx(fileBuffer, defaultTitle);
    } else if (extension === 'md' || extension === 'markdown') {
      const defaultTitle = fileName.replace(/\.(md|markdown)$/i, '');
      const textContent = fileBuffer.toString('utf-8');
      parseResult = await parseMarkdown(textContent, defaultTitle);
    } else if (extension === 'txt') {
      const defaultTitle = fileName.replace(/\.txt$/i, '');
      const textContent = fileBuffer.toString('utf-8');
      parseResult = parsePlainText(textContent, defaultTitle);
    } else {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file format (.${extension}). Supported formats: .docx, .md, .txt`,
        },
        { status: 400 }
      );
    }

    if (action === 'parse_only') {
      return NextResponse.json({
        success: true,
        data: {
          title: parseResult.title,
          contentHtml: parseResult.contentHtml,
          fileName,
          fileType: parseResult.fileType,
        },
      });
    }

    // Default action: Create document
    if (!ownerId) {
      return NextResponse.json({ success: false, error: 'ownerId is required to create a document' }, { status: 400 });
    }

    const document = await prisma.document.create({
      data: {
        title: parseResult.title || fileName,
        contentHtml: parseResult.contentHtml,
        contentJson: '{}',
        ownerId,
        versions: {
          create: {
            title: parseResult.title || fileName,
            contentHtml: parseResult.contentHtml,
            contentJson: '{}',
            versionNumber: 1,
            summary: `Imported from ${fileName}`,
            createdById: ownerId,
          },
        },
        attachments: {
          create: {
            fileName,
            fileType: file.type || `application/${extension}`,
            fileSize: file.size,
            fileData: fileBuffer.toString('base64'),
            uploadedById: ownerId,
          },
        },
      },
      include: {
        owner: true,
        collaborators: {
          include: { user: true },
        },
        attachments: true,
      },
    });

    return NextResponse.json({
      success: true,
      document,
      message: `Successfully imported "${fileName}" into a new editable document.`,
    }, { status: 201 });
  } catch (error) {
    console.error('Error handling file upload:', error);
    return NextResponse.json({ success: false, error: 'Failed to process file upload' }, { status: 500 });
  }
}
