'use client';

import React from 'react';
import { FolderOpen, UserCheck, Users, Star, Plus } from 'lucide-react';

interface SidebarProps {
  activeFilter: 'all' | 'owned' | 'shared' | 'starred';
  setActiveFilter: (filter: 'all' | 'owned' | 'shared' | 'starred') => void;
  onSelectTemplate?: (templateId: string) => void;
  onCreateNew?: () => void;
  docCounts?: { all: number; owned: number; shared: number; starred: number };
}

export default function Sidebar({ activeFilter, setActiveFilter, onSelectTemplate, onCreateNew, docCounts }: SidebarProps) {
  const navItems = [
    { id: 'all', label: 'All documents', icon: FolderOpen, count: docCounts?.all },
    { id: 'owned', label: 'My documents', icon: UserCheck, count: docCounts?.owned },
    { id: 'shared', label: 'Shared with me', icon: Users, count: docCounts?.shared },
    { id: 'starred', label: 'Starred', icon: Star, count: docCounts?.starred },
  ] as const;

  const templates = [
    { id: 'template-prd', label: 'Product PRD' },
    { id: 'template-meeting-notes', label: 'Meeting notes' },
    { id: 'template-tech-design', label: 'Technical RFC' },
  ];

  return (
    <aside className="hidden w-52 shrink-0 flex-col gap-6 lg:flex">
      {onCreateNew && (
        <button onClick={onCreateNew} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-tint/[0.08] py-2 text-[13px] font-medium text-fg transition-colors hover:bg-tint/[0.12]">
          <Plus className="h-3.5 w-3.5" /><span>New document</span>
        </button>
      )}

      <nav className="flex flex-col gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeFilter === item.id;
          return (
            <button key={item.id} onClick={() => setActiveFilter(item.id)}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${isActive ? 'bg-tint/[0.06] font-medium text-fg' : 'text-fg-2 hover:bg-tint/[0.04] hover:text-fg'}`}>
              <div className="flex items-center gap-2"><Icon className="h-4 w-4" /><span>{item.label}</span></div>
              {item.count !== undefined && item.count > 0 && <span className="text-[11px] tabular-nums text-fg-3">{item.count}</span>}
            </button>
          );
        })}
      </nav>

      <div>
        <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-fg-3">Templates</p>
        <div className="flex flex-col gap-0.5">
          {templates.map((t) => (
            <button key={t.id} onClick={() => onSelectTemplate && onSelectTemplate(t.id)}
              className="rounded-md px-2.5 py-1.5 text-left text-[13px] text-fg-2 transition-colors hover:bg-tint/[0.04] hover:text-fg">
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
