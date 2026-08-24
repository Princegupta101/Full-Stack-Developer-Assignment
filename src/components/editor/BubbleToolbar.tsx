'use client';

import React from 'react';
import { BubbleMenu, Editor } from '@tiptap/react';
import { Bold, Italic, Underline as UnderlineIcon, Strikethrough, Highlighter, Heading2, Quote, Code } from 'lucide-react';

interface BubbleToolbarProps { editor: Editor | null; disabled?: boolean; }

export default function BubbleToolbar({ editor, disabled }: BubbleToolbarProps) {
  if (!editor || disabled) return null;
  const btn = (active: boolean) => `flex items-center justify-center rounded p-1.5 transition-colors ${active ? 'bg-tint/[0.15] text-fg' : 'text-fg-2 hover:bg-tint/[0.1] hover:text-fg'}`;
  return (
    <BubbleMenu editor={editor} tippyOptions={{ duration: 100 }} className="bubble-menu-wrapper">
      <div className="flex items-center gap-0.5 rounded-lg border border-tint/[0.1] bg-popover p-0.5 shadow-xl shadow-black/50">
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={btn(editor.isActive('bold'))}><Bold className="h-3.5 w-3.5" /></button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} className={btn(editor.isActive('italic'))}><Italic className="h-3.5 w-3.5" /></button>
        <button onClick={() => editor.chain().focus().toggleUnderline().run()} className={btn(editor.isActive('underline'))}><UnderlineIcon className="h-3.5 w-3.5" /></button>
        <button onClick={() => editor.chain().focus().toggleStrike().run()} className={btn(editor.isActive('strike'))}><Strikethrough className="h-3.5 w-3.5" /></button>
        <button onClick={() => editor.chain().focus().toggleHighlight().run()} className={btn(editor.isActive('highlight'))}><Highlighter className="h-3.5 w-3.5" /></button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={btn(editor.isActive('heading', { level: 2 }))}><Heading2 className="h-3.5 w-3.5" /></button>
        <button onClick={() => editor.chain().focus().toggleBlockquote().run()} className={btn(editor.isActive('blockquote'))}><Quote className="h-3.5 w-3.5" /></button>
        <button onClick={() => editor.chain().focus().toggleCode().run()} className={btn(editor.isActive('code'))}><Code className="h-3.5 w-3.5" /></button>
      </div>
    </BubbleMenu>
  );
}
