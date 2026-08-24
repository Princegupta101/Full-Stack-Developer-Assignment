'use client';

import React from 'react';
import { DocumentItem } from '@/lib/types';
import { convertHtmlToMarkdown, stripHtml } from '@/lib/fileParser';
import { X, FileCode, FileType, FileText, Printer } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  doc: DocumentItem;
}

export default function ExportModal({ isOpen, onClose, doc }: ExportModalProps) {
  if (!isOpen) return null;

  const downloadFile = (content: string, filename: string, type: string) => {
    if (typeof window === 'undefined') return;
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = filename;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onClose();
  };

  const slug = doc.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();

  const exportMd = () => downloadFile(convertHtmlToMarkdown(doc.contentHtml), `${slug}.md`, 'text/markdown');

  const exportHtml = () => {
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${doc.title}</title><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;max-width:740px;margin:40px auto;padding:0 24px;color:#1a1a1a}h1,h2,h3{color:#111}pre{background:#f5f5f5;padding:14px;border-radius:6px}blockquote{border-left:3px solid #ddd;margin:16px 0;padding-left:16px;color:#666}table{border-collapse:collapse;width:100%;margin:16px 0}td,th{border:1px solid #ddd;padding:10px}</style></head><body>${doc.contentHtml}</body></html>`;
    downloadFile(html, `${slug}.html`, 'text/html');
  };

  const exportTxt = () => downloadFile(stripHtml(doc.contentHtml), `${slug}.txt`, 'text/plain');

  const printPdf = () => { if (typeof window !== 'undefined') window.print(); onClose(); };

  const options = [
    { label: 'Markdown', desc: '.md file', icon: FileCode, action: exportMd },
    { label: 'HTML Document', desc: '.html file', icon: FileType, action: exportHtml },
    { label: 'Print / Save as PDF', desc: 'System dialog', icon: Printer, action: printPdf },
    { label: 'Plain Text', desc: '.txt file', icon: FileText, action: exportTxt },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm overflow-hidden rounded-xl border border-tint/[0.08] bg-popover text-fg shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-[14px] font-semibold text-fg">Export</h2>
          <button onClick={onClose} className="text-fg-3 hover:text-fg-2"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex flex-col gap-1 px-3 pb-4">
          {options.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.label}
                onClick={opt.action}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-tint/[0.04]"
              >
                <Icon className="h-4 w-4 text-fg-3" />
                <div>
                  <p className="text-[13px] text-fg">{opt.label}</p>
                  <p className="text-[11px] text-fg-3">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
