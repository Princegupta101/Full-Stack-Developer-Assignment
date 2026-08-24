'use client';

import React from 'react';
import { Editor } from '@tiptap/react';
import { Bold, Italic, Underline as UnderlineIcon, Strikethrough, Heading1, Heading2, Heading3, List, ListOrdered, CheckSquare, Quote, Code, Minus, Highlighter, Undo, Redo, Table as TableIcon, Plus, Trash2, Image as ImageIcon } from 'lucide-react';

interface EditorToolbarProps { editor: Editor | null; disabled?: boolean; }

export default function EditorToolbar({ editor, disabled }: EditorToolbarProps) {
  if (!editor) return null;
  const btn = (active: boolean) => `flex items-center justify-center rounded p-1.5 transition-colors ${active ? 'bg-tint/[0.1] text-fg' : 'text-fg-3 hover:bg-tint/[0.06] hover:text-fg-2'} ${disabled ? 'opacity-30 pointer-events-none' : ''}`;
  const sep = 'mx-0.5 h-4 w-px bg-tint/[0.06]';
  const addImage = () => { if (typeof window !== 'undefined') { const url = window.prompt('Image URL:'); if (url) editor.chain().focus().setImage({ src: url }).run(); } };

  return (
    <div className="sticky top-12 z-40 flex flex-wrap items-center gap-0.5 border-b border-tint/[0.06] bg-pg/90 px-3 py-1.5 backdrop-blur-lg">
      <button onClick={() => editor.chain().focus().undo().run()} disabled={disabled || !editor.can().undo()} className={btn(false)}><Undo className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().redo().run()} disabled={disabled || !editor.can().redo()} className={btn(false)}><Redo className="h-4 w-4" /></button>
      <div className={sep} />
      <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} disabled={disabled} className={btn(editor.isActive('heading', { level: 1 }))}><Heading1 className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} disabled={disabled} className={btn(editor.isActive('heading', { level: 2 }))}><Heading2 className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} disabled={disabled} className={btn(editor.isActive('heading', { level: 3 }))}><Heading3 className="h-4 w-4" /></button>
      <div className={sep} />
      <button onClick={() => editor.chain().focus().toggleBold().run()} disabled={disabled} className={btn(editor.isActive('bold'))}><Bold className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleItalic().run()} disabled={disabled} className={btn(editor.isActive('italic'))}><Italic className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleUnderline().run()} disabled={disabled} className={btn(editor.isActive('underline'))}><UnderlineIcon className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleStrike().run()} disabled={disabled} className={btn(editor.isActive('strike'))}><Strikethrough className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleHighlight().run()} disabled={disabled} className={btn(editor.isActive('highlight'))}><Highlighter className="h-4 w-4" /></button>
      <div className={sep} />
      <button onClick={() => editor.chain().focus().toggleBulletList().run()} disabled={disabled} className={btn(editor.isActive('bulletList'))}><List className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleOrderedList().run()} disabled={disabled} className={btn(editor.isActive('orderedList'))}><ListOrdered className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleTaskList().run()} disabled={disabled} className={btn(editor.isActive('taskList'))}><CheckSquare className="h-4 w-4" /></button>
      <div className={sep} />
      <button onClick={() => editor.chain().focus().toggleBlockquote().run()} disabled={disabled} className={btn(editor.isActive('blockquote'))}><Quote className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().toggleCodeBlock().run()} disabled={disabled} className={btn(editor.isActive('codeBlock'))}><Code className="h-4 w-4" /></button>
      <button onClick={() => editor.chain().focus().setHorizontalRule().run()} disabled={disabled} className={btn(false)}><Minus className="h-4 w-4" /></button>
      <div className={sep} />
      <button onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} disabled={disabled} className={btn(editor.isActive('table'))}><TableIcon className="h-4 w-4" /></button>
      {editor.isActive('table') && (
        <>
          <button onClick={() => editor.chain().focus().addRowAfter().run()} disabled={disabled} className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-fg-2 hover:bg-tint/[0.06]"><Plus className="h-3 w-3" /> Row</button>
          <button onClick={() => editor.chain().focus().addColumnAfter().run()} disabled={disabled} className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-fg-2 hover:bg-tint/[0.06]"><Plus className="h-3 w-3" /> Col</button>
          <button onClick={() => editor.chain().focus().deleteTable().run()} disabled={disabled} className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-red-400/70 hover:bg-red-500/10"><Trash2 className="h-3 w-3" /> Table</button>
        </>
      )}
      <button onClick={addImage} disabled={disabled} className={btn(false)}><ImageIcon className="h-4 w-4" /></button>
    </div>
  );
}
