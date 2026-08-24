'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/authContext';
import { DocumentItem } from '@/lib/types';
import { canEdit } from '@/lib/permissions';
import TipTapEditor from '@/components/editor/TipTapEditor';
import ShareModal from '@/components/modals/ShareModal';
import VersionHistoryModal from '@/components/modals/VersionHistoryModal';
import CommentsDrawer from '@/components/modals/CommentsDrawer';
import ExportModal from '@/components/modals/ExportModal';
import UploadModal from '@/components/modals/UploadModal';
import ShortcutsModal from '@/components/modals/ShortcutsModal';
import { ChevronLeft, Share2, History, MessageSquare, Download, Upload, Star, ChevronDown, Check } from 'lucide-react';

export default function DocumentEditorPage() {
  const params = useParams();
  const router = useRouter();
  const docId = params.id as string;
  const { currentUser, allUsers, switchUser } = useAuth();

  const [docItem, setDocItem] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | 'idle'>('saved');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isVersionOpen, setIsVersionOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedContent = useRef<{ html: string; json: any }>({ html: '', json: null });

  const fetchDocument = useCallback(async () => {
    if (!docId || !currentUser?.id) return;
    try {
      const res = await fetch(`/api/documents/${docId}?userId=${currentUser.id}`);
      const data = await res.json();
      if (data.success && data.document) { setDocItem(data.document); setTitle(data.document.title); lastSavedContent.current = { html: data.document.contentHtml, json: JSON.parse(data.document.contentJson || '{}') }; }
      else setError(data.error || 'Failed to load document');
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  }, [docId, currentUser?.id]);

  useEffect(() => { fetchDocument(); }, [fetchDocument]);

  const userCanEdit = docItem ? canEdit(docItem.userRole || 'none') : false;

  const saveDocumentChanges = async (newHtml?: string, newJson?: any, newTitle?: string) => {
    if (!docItem || !userCanEdit) return;
    setSaveStatus('saving');
    try {
      const res = await fetch(`/api/documents/${docItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, title: newTitle !== undefined ? newTitle : title, contentHtml: newHtml !== undefined ? newHtml : lastSavedContent.current.html, contentJson: newJson !== undefined ? newJson : lastSavedContent.current.json }) });
      const data = await res.json();
      if (data.success) { setSaveStatus('saved'); if (newHtml !== undefined) lastSavedContent.current.html = newHtml; if (newJson !== undefined) lastSavedContent.current.json = newJson; }
      else setSaveStatus('error');
    } catch { setSaveStatus('error'); }
  };

  const handleContentChange = (html: string, json: any) => {
    if (!userCanEdit) return;
    setSaveStatus('saving');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => saveDocumentChanges(html, json), 1200);
  };

  const handleTitleBlur = () => { if (docItem && title !== docItem.title) saveDocumentChanges(undefined, undefined, title); };

  const handleToggleStar = async () => {
    if (!docItem) return;
    const next = !docItem.isStarred;
    setDocItem({ ...docItem, isStarred: next });
    try { await fetch(`/api/documents/${docItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUser.id, isStarred: next }) }); } catch (err) { console.error(err); }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-pg text-[13px] text-fg-3">Loading...</div>;
  if (error || !docItem) return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-pg">
      <p className="text-[13px] text-red-400">{error || 'Document not found'}</p>
      <Link href="/" className="rounded-md bg-tint/[0.08] px-3 py-1.5 text-[13px] text-fg transition-colors hover:bg-tint/[0.12]">Back to dashboard</Link>
    </div>
  );

  const tbtn = (active?: boolean) => `flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${active ? 'bg-tint/[0.08] text-fg' : 'text-fg-2 hover:bg-tint/[0.06] hover:text-fg'}`;

  return (
    <div className="flex min-h-screen flex-col bg-pg text-fg">
      <header className="sticky top-0 z-50 flex h-12 items-center justify-between border-b border-tint/[0.06] bg-pg/80 px-3 backdrop-blur-xl">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link href="/" className="flex h-7 w-7 items-center justify-center rounded-md text-fg-3 transition-colors hover:bg-tint/[0.06] hover:text-fg-2"><ChevronLeft className="h-4 w-4" /></Link>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={handleTitleBlur} disabled={!userCanEdit} placeholder="Untitled" className="max-w-sm truncate border-none bg-transparent px-1 py-0.5 text-[14px] font-medium text-fg outline-none placeholder-fg-4" />
          <button onClick={handleToggleStar} className="p-0.5 text-fg-4 transition-colors hover:text-amber-400"><Star className={`h-3.5 w-3.5 ${docItem.isStarred ? 'fill-amber-400 text-amber-400' : ''}`} /></button>
        </div>

        <div className="flex items-center gap-0.5">
          <div className="mr-2 flex -space-x-1.5">
            <div title={docItem.owner?.name} className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-pg bg-el text-[10px] font-medium text-fg">
              {docItem.owner?.avatar ? <img src={docItem.owner.avatar} alt="" className="h-full w-full object-cover" /> : (docItem.owner?.name?.charAt(0) || 'O')}
            </div>
            {docItem.collaborators?.slice(0, 3).map((c) => (
              <div key={c.id} title={c.user?.name} className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-pg bg-el text-[10px] font-medium text-fg">
                {c.user?.avatar ? <img src={c.user.avatar} alt="" className="h-full w-full object-cover" /> : (c.user?.name?.charAt(0) || 'U')}
              </div>
            ))}
          </div>

          <button onClick={() => setIsUploadOpen(true)} className={tbtn()}><Upload className="h-3.5 w-3.5" /><span className="hidden sm:inline">Import</span></button>
          <button onClick={() => setIsVersionOpen(true)} className={tbtn()}><History className="h-3.5 w-3.5" /><span className="hidden sm:inline">History</span></button>
          <button onClick={() => setIsCommentsOpen(!isCommentsOpen)} className={tbtn(isCommentsOpen)}><MessageSquare className="h-3.5 w-3.5" /><span className="hidden sm:inline">Comments</span></button>
          <button onClick={() => setIsExportOpen(true)} className={tbtn()}><Download className="h-3.5 w-3.5" /><span className="hidden sm:inline">Export</span></button>
          <button onClick={() => setIsShareOpen(true)} className="ml-1 flex items-center gap-1.5 rounded-md bg-tint/[0.08] px-3 py-1.5 text-[13px] font-medium text-fg transition-colors hover:bg-tint/[0.12]"><Share2 className="h-3.5 w-3.5" /><span>Share</span></button>

          <div className="relative ml-1">
            <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-1 rounded-md p-1 transition-colors hover:bg-tint/[0.06]">
              <div className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-el text-[10px] font-medium text-fg">{currentUser?.avatar ? <img src={currentUser.avatar} alt="" className="h-full w-full object-cover" /> : currentUser?.name.charAt(0)}</div>
              <ChevronDown className="h-3 w-3 text-fg-3" />
            </button>
            {showUserMenu && (
              <>
                <div onClick={() => setShowUserMenu(false)} className="fixed inset-0 z-40" />
                <div className="absolute right-0 top-full z-50 mt-1.5 w-56 rounded-lg border border-tint/[0.08] bg-popover p-1 shadow-xl shadow-black/40">
                  <p className="px-2 py-1.5 text-[11px] font-medium text-fg-3">Switch account</p>
                  {allUsers.map((user) => (
                    <button key={user.id} onClick={() => { switchUser(user.id); setShowUserMenu(false); setTimeout(fetchDocument, 100); }}
                      className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors ${user.id === currentUser.id ? 'bg-tint/[0.06] text-fg' : 'text-fg-2 hover:bg-tint/[0.04]'}`}>
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-el text-[10px] font-medium text-fg">{user.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : user.name.charAt(0)}</div>
                      <div className="min-w-0 flex-1"><p className="truncate text-[13px]">{user.name}</p><p className="truncate text-[11px] text-fg-3">{user.role}</p></div>
                      {user.id === currentUser.id && <Check className="h-3.5 w-3.5 text-fg-2" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="relative flex flex-1">
        <TipTapEditor key={docItem.id} initialContent={docItem.contentHtml} onContentChange={handleContentChange} canEdit={userCanEdit} saveStatus={saveStatus} documentTitle={docItem.title} />
        <CommentsDrawer isOpen={isCommentsOpen} onClose={() => setIsCommentsOpen(false)} doc={docItem} />
      </div>

      <ShareModal isOpen={isShareOpen} onClose={() => setIsShareOpen(false)} doc={docItem} onUpdateDocument={(u) => setDocItem((p) => (p ? { ...p, ...u } : null))} />
      <VersionHistoryModal isOpen={isVersionOpen} onClose={() => setIsVersionOpen(false)} doc={docItem} canEdit={userCanEdit} onRestoreSuccess={(d) => { setDocItem(d); setTitle(d.title); window.location.reload(); }} />
      <ExportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} doc={docItem} />
      <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} activeDocId={docItem.id} onImportSuccess={(p) => { saveDocumentChanges(p.contentHtml, undefined, p.title); setTitle(p.title); window.location.reload(); }} />
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
    </div>
  );
}
