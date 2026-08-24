'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { DocumentItem } from '@/lib/types';
import { DOCUMENT_TEMPLATES } from '@/lib/seedData';
import { stripHtml } from '@/lib/fileParser';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import UploadModal from '@/components/modals/UploadModal';
import ShortcutsModal from '@/components/modals/ShortcutsModal';
import { Plus, Upload, FileText, Star, Trash2, LayoutGrid, List as ListIcon } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const { currentUser } = useAuth();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'owned' | 'shared' | 'starred'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  useEffect(() => { if (currentUser?.id) fetchDocuments(); }, [currentUser?.id, activeFilter]);

  const fetchDocuments = async () => {
    setLoadingDocs(true);
    try {
      const res = await fetch(`/api/documents?userId=${currentUser.id}&filter=${activeFilter}&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data.success && data.documents) setDocuments(data.documents);
    } catch (err) { console.error(err); }
    finally { setLoadingDocs(false); }
  };

  useEffect(() => {
    const h = setTimeout(() => { if (currentUser?.id) fetchDocuments(); }, 250);
    return () => clearTimeout(h);
  }, [searchQuery]);

  const handleCreateDocument = async (html?: string, title?: string) => {
    try {
      const res = await fetch('/api/documents', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title || 'Untitled Document', contentHtml: html || '<p>Start typing...</p>', contentJson: '{}', ownerId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success && data.document?.id) router.push(`/doc/${data.document.id}`);
    } catch (err) { console.error(err); }
  };

  const handleToggleStar = async (e: React.MouseEvent, doc: DocumentItem) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/documents/${doc.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUser.id, isStarred: !doc.isStarred }) });
      const data = await res.json();
      if (data.success) setDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...d, isStarred: !doc.isStarred } : d)));
    } catch (err) { console.error(err); }
  };

  const handleDeleteDocument = async (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    if (!confirm('Delete this document?')) return;
    try {
      const res = await fetch(`/api/documents/${docId}?userId=${currentUser.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) setDocuments((prev) => prev.filter((d) => d.id !== docId));
      else alert(data.error || 'Failed to delete');
    } catch (err) { console.error(err); }
  };

  const docCounts = useMemo(() => ({
    all: documents.length,
    owned: documents.filter((d) => d.ownerId === currentUser?.id).length,
    shared: documents.filter((d) => d.ownerId !== currentUser?.id).length,
    starred: documents.filter((d) => d.isStarred).length,
  }), [documents, currentUser]);

  const getRoleName = (doc: DocumentItem) => doc.ownerId === currentUser.id ? 'Owner' : doc.userRole === 'editor' ? 'Editor' : 'Viewer';

  return (
    <div className="min-h-screen bg-pg text-fg">
      <Navbar onOpenUpload={() => setIsUploadOpen(true)} onOpenShortcuts={() => setIsShortcutsOpen(true)} onCreateNew={() => handleCreateDocument()} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      <div className="mx-auto flex w-full max-w-6xl gap-8 px-5 py-8">
        <Sidebar activeFilter={activeFilter} setActiveFilter={setActiveFilter} onSelectTemplate={(id) => { const t = DOCUMENT_TEMPLATES.find((x) => x.id === id); if (t) handleCreateDocument(t.contentHtml, t.title); }} onCreateNew={() => handleCreateDocument()} docCounts={docCounts} />

        <main className="flex min-w-0 flex-1 flex-col gap-10">
          {/* Templates */}
          <section>
            <h2 className="mb-3 text-[13px] font-medium text-fg-2">Start a new document</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              <button onClick={() => handleCreateDocument()} className="group flex flex-col items-center rounded-lg border border-dashed border-tint/[0.08] bg-transparent p-5 text-center transition-colors hover:border-tint/[0.15] hover:bg-tint/[0.03]">
                <Plus className="mb-2 h-5 w-5 text-fg-3 transition-colors group-hover:text-fg-2" />
                <span className="text-[13px] font-medium text-fg-2">Blank</span>
              </button>
              {DOCUMENT_TEMPLATES.map((t) => (
                <button key={t.id} onClick={() => handleCreateDocument(t.contentHtml, t.title)} className="group flex flex-col items-center rounded-lg border border-tint/[0.06] bg-tint/[0.02] p-5 text-center transition-colors hover:border-tint/[0.12] hover:bg-tint/[0.04]">
                  <FileText className="mb-2 h-5 w-5 text-fg-3 transition-colors group-hover:text-fg-2" />
                  <span className="line-clamp-1 text-[13px] font-medium text-fg-2">{t.title}</span>
                </button>
              ))}
              <button onClick={() => setIsUploadOpen(true)} className="group flex flex-col items-center rounded-lg border border-dashed border-tint/[0.08] bg-transparent p-5 text-center transition-colors hover:border-tint/[0.15] hover:bg-tint/[0.03]">
                <Upload className="mb-2 h-5 w-5 text-fg-3 transition-colors group-hover:text-fg-2" />
                <span className="text-[13px] font-medium text-fg-2">Upload</span>
              </button>
            </div>
          </section>

          {/* Documents */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-fg">{activeFilter === 'all' ? 'All documents' : activeFilter === 'owned' ? 'My documents' : activeFilter === 'shared' ? 'Shared with me' : 'Starred'}</h2>
              <div className="flex items-center gap-0.5 rounded-md bg-tint/[0.04] p-0.5">
                <button onClick={() => setViewMode('grid')} className={`rounded p-1 transition-colors ${viewMode === 'grid' ? 'bg-tint/[0.08] text-fg' : 'text-fg-3 hover:text-fg-2'}`}><LayoutGrid className="h-3.5 w-3.5" /></button>
                <button onClick={() => setViewMode('list')} className={`rounded p-1 transition-colors ${viewMode === 'list' ? 'bg-tint/[0.08] text-fg' : 'text-fg-3 hover:text-fg-2'}`}><ListIcon className="h-3.5 w-3.5" /></button>
              </div>
            </div>

            {loadingDocs ? (
              <div className="py-20 text-center text-[13px] text-fg-3">Loading...</div>
            ) : documents.length === 0 ? (
              <div className="flex flex-col items-center py-20 text-center">
                <FileText className="mb-3 h-8 w-8 text-fg-4" />
                <p className="text-[13px] text-fg-2">{searchQuery ? `No results for "${searchQuery}"` : 'No documents yet'}</p>
                <button onClick={() => handleCreateDocument()} className="mt-4 rounded-md bg-tint/[0.08] px-3 py-1.5 text-[13px] font-medium text-fg transition-colors hover:bg-tint/[0.12]">Create a document</button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {documents.map((doc) => {
                  const snippet = stripHtml(doc.contentHtml).slice(0, 120) || 'Empty document';
                  const date = new Date(doc.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' });
                  return (
                    <div key={doc.id} onClick={() => router.push(`/doc/${doc.id}`)} className="group flex cursor-pointer flex-col rounded-lg border border-tint/[0.06] bg-tint/[0.02] transition-colors hover:border-tint/[0.1] hover:bg-tint/[0.04]">
                      <div className="flex-1 p-4">
                        <div className="mb-1.5 flex items-start justify-between gap-2">
                          <h3 className="truncate text-[14px] font-medium text-fg group-hover:text-fg">{doc.title}</h3>
                          <button onClick={(e) => handleToggleStar(e, doc)} className="shrink-0 p-0.5 text-fg-4 transition-colors hover:text-amber-400">
                            <Star className={`h-3.5 w-3.5 ${doc.isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
                          </button>
                        </div>
                        <p className="line-clamp-2 text-[12px] leading-relaxed text-fg-3">{snippet}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-tint/[0.04] px-4 py-2.5">
                        <div className="flex items-center gap-2 text-[12px] text-fg-3">
                          <span>{doc.owner?.name?.split(' ')[0] || 'Owner'}</span>
                          <span className="text-fg-4">·</span>
                          <span>{getRoleName(doc)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-fg-4">{date}</span>
                          {doc.ownerId === currentUser.id && (
                            <button onClick={(e) => handleDeleteDocument(e, doc.id)} className="p-0.5 text-fg-4 opacity-0 transition-all hover:text-red-400 group-hover:opacity-100"><Trash2 className="h-3 w-3" /></button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border border-tint/[0.06]">
                <table className="w-full text-left">
                  <thead><tr className="border-b border-tint/[0.06] text-[12px] text-fg-3"><th className="px-3 py-2.5 font-medium">Name</th><th className="px-3 py-2.5 font-medium">Owner</th><th className="px-3 py-2.5 font-medium">Access</th><th className="px-3 py-2.5 font-medium">Modified</th><th className="w-16 px-3 py-2.5"></th></tr></thead>
                  <tbody className="divide-y divide-tint/[0.04]">
                    {documents.map((doc) => (
                      <tr key={doc.id} onClick={() => router.push(`/doc/${doc.id}`)} className="group cursor-pointer transition-colors hover:bg-tint/[0.03]">
                        <td className="px-3 py-2.5"><div className="flex items-center gap-2 text-[13px] text-fg"><FileText className="h-4 w-4 text-fg-3" /><span className="truncate">{doc.title}</span></div></td>
                        <td className="px-3 py-2.5 text-[13px] text-fg-2">{doc.owner?.name || 'Owner'}</td>
                        <td className="px-3 py-2.5 text-[13px] text-fg-3">{getRoleName(doc)}</td>
                        <td className="px-3 py-2.5 text-[13px] text-fg-3">{new Date(doc.updatedAt).toLocaleDateString()}</td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100">
                            <button onClick={(e) => handleToggleStar(e, doc)} className="p-0.5 text-fg-4 hover:text-amber-400"><Star className={`h-3.5 w-3.5 ${doc.isStarred ? 'fill-amber-400 text-amber-400' : ''}`} /></button>
                            {doc.ownerId === currentUser.id && <button onClick={(e) => handleDeleteDocument(e, doc.id)} className="p-0.5 text-fg-4 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} />
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
    </div>
  );
}
