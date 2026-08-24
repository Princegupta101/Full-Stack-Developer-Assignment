'use client';

import React from 'react';
import { X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Ctrl+B', action: 'Bold' },
    { key: 'Ctrl+I', action: 'Italic' },
    { key: 'Ctrl+U', action: 'Underline' },
    { key: 'Ctrl+Z', action: 'Undo' },
    { key: 'Ctrl+Y', action: 'Redo' },
    { key: '# Space', action: 'Heading 1' },
    { key: '## Space', action: 'Heading 2' },
    { key: '### Space', action: 'Heading 3' },
    { key: '- Space', action: 'Bullet list' },
    { key: '1. Space', action: 'Numbered list' },
    { key: '[ ] Space', action: 'Checklist' },
    { key: '> Space', action: 'Quote' },
    { key: '``` Enter', action: 'Code block' },
    { key: '--- Enter', action: 'Divider' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm overflow-hidden rounded-xl border border-tint/[0.08] bg-popover text-fg shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-[14px] font-semibold text-fg">Keyboard shortcuts</h2>
          <button onClick={onClose} className="text-fg-3 hover:text-fg-2"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex max-h-80 flex-col gap-0.5 overflow-y-auto px-3 pb-4">
          {shortcuts.map((s, i) => (
            <div key={i} className="flex items-center justify-between rounded-md px-3 py-1.5 hover:bg-tint/[0.02]">
              <span className="text-[13px] text-fg-2">{s.action}</span>
              <kbd className="rounded border border-tint/[0.08] bg-tint/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-fg-2">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
