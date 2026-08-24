'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/authContext';
import { FileText, Upload, Plus, Sun, Moon, Keyboard, ChevronDown, Check, Search } from 'lucide-react';

interface NavbarProps {
  onOpenUpload?: () => void;
  onOpenShortcuts?: () => void;
  onCreateNew?: () => void;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
}

export default function Navbar({ onOpenUpload, onOpenShortcuts, onCreateNew, searchQuery, setSearchQuery }: NavbarProps) {
  const { currentUser, allUsers, switchUser } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (typeof window !== 'undefined') {
      window.document.documentElement.setAttribute('data-theme', next);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-tint/[0.06] bg-pg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-tint/[0.08]">
            <FileText className="h-4 w-4 text-fg-2" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-fg">Ajaia Docs</span>
        </Link>

        {setSearchQuery !== undefined && (
          <div className="relative hidden max-w-sm flex-1 md:block">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery || ''}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-tint/[0.06] bg-tint/[0.04] py-1.5 pl-8 pr-3 text-[13px] text-fg placeholder-fg-3 outline-none transition-colors focus:border-tint/[0.12] focus:bg-tint/[0.06]"
            />
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-3" />
          </div>
        )}

        <div className="flex items-center gap-1.5">
          {onOpenUpload && (
            <button onClick={onOpenUpload} className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] text-fg-2 transition-colors hover:bg-tint/[0.06] hover:text-fg">
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Import</span>
            </button>
          )}

          {onCreateNew && (
            <button onClick={onCreateNew} className="flex items-center gap-1.5 rounded-md bg-tint/[0.08] px-3 py-1.5 text-[13px] font-medium text-fg transition-colors hover:bg-tint/[0.12]">
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          )}

          <button onClick={toggleTheme} className="flex h-7 w-7 items-center justify-center rounded-md text-fg-3 transition-colors hover:bg-tint/[0.06] hover:text-fg-2">
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {onOpenShortcuts && (
            <button onClick={onOpenShortcuts} className="flex h-7 w-7 items-center justify-center rounded-md text-fg-3 transition-colors hover:bg-tint/[0.06] hover:text-fg-2">
              <Keyboard className="h-3.5 w-3.5" />
            </button>
          )}

          <div className="relative ml-1">
            <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-1.5 rounded-md py-1 pl-1 pr-1.5 transition-colors hover:bg-tint/[0.06]">
              <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-el text-[11px] font-medium text-fg">
                {currentUser?.avatar ? <img src={currentUser.avatar} alt="" className="h-full w-full object-cover" /> : currentUser?.name.charAt(0)}
              </div>
              <span className="hidden max-w-[80px] truncate text-[13px] text-fg-2 sm:inline">{currentUser?.name.split(' ')[0]}</span>
              <ChevronDown className="h-3 w-3 text-fg-3" />
            </button>

            {showUserMenu && (
              <>
                <div onClick={() => setShowUserMenu(false)} className="fixed inset-0 z-40" />
                <div className="absolute right-0 top-full z-50 mt-1.5 w-56 rounded-lg border border-tint/[0.08] bg-popover p-1 shadow-xl shadow-black/40">
                  <p className="px-2 py-1.5 text-[11px] font-medium text-fg-3">Switch account</p>
                  {allUsers.map((user) => {
                    const isCurrent = user.id === currentUser?.id;
                    return (
                      <button key={user.id} onClick={() => { switchUser(user.id); setShowUserMenu(false); }}
                        className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors ${isCurrent ? 'bg-tint/[0.06] text-fg' : 'text-fg-2 hover:bg-tint/[0.04]'}`}>
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-el text-[10px] font-medium text-fg">
                          {user.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : user.name.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px]">{user.name}</p>
                          <p className="truncate text-[11px] text-fg-3">{user.role}</p>
                        </div>
                        {isCurrent && <Check className="h-3.5 w-3.5 text-fg-2" />}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
