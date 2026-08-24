'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Highlight from '@tiptap/extension-highlight';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Image from '@tiptap/extension-image';
import EditorToolbar from './EditorToolbar';
import BubbleToolbar from './BubbleToolbar';
import { stripHtml } from '@/lib/fileParser';
import { Lock, Check, Loader2 } from 'lucide-react';

interface TipTapEditorProps { initialContent: string; onContentChange: (html: string, json: any) => void; canEdit: boolean; saveStatus: 'saved' | 'saving' | 'error' | 'idle'; documentTitle: string; }

export default function TipTapEditor({ initialContent, onContentChange, canEdit, saveStatus, documentTitle }: TipTapEditorProps) {
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }), Underline, Highlight, TextStyle, Color, Image,
      Table.configure({ resizable: true }), TableRow, TableHeader, TableCell,
      TaskList, TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: 'Start writing...' }),
    ],
    content: initialContent || '<p></p>',
    editable: canEdit,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML(); const json = editor.getJSON(); const text = stripHtml(html);
      setWordCount(text ? text.split(/\s+/).filter(Boolean).length : 0); setCharCount(text.length);
      onContentChange(html, json);
    },
  });

  useEffect(() => { if (editor && initialContent) { const t = stripHtml(initialContent); setWordCount(t ? t.split(/\s+/).filter(Boolean).length : 0); setCharCount(t.length); } }, [editor, initialContent]);
  useEffect(() => { if (editor) editor.setEditable(canEdit); }, [editor, canEdit]);
  const readingTime = useMemo(() => Math.ceil(wordCount / 200) || 1, [wordCount]);

  return (
    <div className="flex flex-1 flex-col min-h-full bg-pg">
      {!canEdit && (
        <div className="flex items-center gap-2 border-b border-amber-500/20 bg-amber-500/[0.05] px-4 py-2 text-[12px] text-amber-600 dark:text-amber-400">
          <Lock className="h-3.5 w-3.5" /><span>View only — you don't have edit access</span>
        </div>
      )}
      <EditorToolbar editor={editor} disabled={!canEdit} />
      <BubbleToolbar editor={editor} disabled={!canEdit} />
      <div className="flex-1 overflow-y-auto px-4 py-8 pb-20 flex justify-center">
        <div className="w-full max-w-3xl min-h-[700px] rounded-lg border border-tint/[0.04] bg-card">
          <EditorContent editor={editor} />
        </div>
      </div>
      <footer className="fixed bottom-0 left-0 right-0 z-40 flex h-7 items-center justify-between border-t border-tint/[0.06] bg-pg/90 px-4 text-[11px] text-fg-4 backdrop-blur-lg">
        <div className="flex items-center gap-3"><span>{wordCount} words</span><span>{charCount} chars</span><span>~{readingTime} min read</span></div>
        <div className="flex items-center gap-1.5">
          {saveStatus === 'saving' && <><Loader2 className="h-3 w-3 animate-spin text-fg-3" /><span className="text-fg-3">Saving...</span></>}
          {saveStatus === 'saved' && <><Check className="h-3 w-3 text-fg-3" /><span>Saved</span></>}
          {saveStatus === 'error' && <span className="text-red-400/70">Save failed</span>}
        </div>
      </footer>
    </div>
  );
}
