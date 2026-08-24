'use client';

import React, { useState, useEffect } from 'react';
import { DocumentVersion, DocumentItem } from '@/lib/types';
import { useAuth } from '@/lib/authContext';
import { X, RotateCcw, Plus, Check, AlertCircle } from 'lucide-react';

interface VersionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  doc: DocumentItem;
  onRestoreSuccess: (restoredDoc: DocumentItem) => void;
  canEdit: boolean;
}

export default function VersionHistoryModal({ isOpen, onClose, doc, onRestoreSuccess, canEdit }: VersionHistoryModalProps) {
  const { currentUser } = useAuth();
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersion | null>(null);
  const [loading, setLoading] = useState(false);
  const [snapshotSummary, setSnapshotSummary] = useState('');
  const [creatingSnapshot, setCreatingSnapshot] = useState(false);
  const [showCreateInput, setShowCreateInput] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) fetchVersions();
  }, [isOpen, doc.id]);

  const fetchVersions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}/versions`);
      const data = await res.json();
      if (data.success && data.versions) {
        setVersions(data.versions);
        if (data.versions.length > 0) setSelectedVersion(data.versions[0]);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleCreateSnapshot = async () => {
    if (!snapshotSummary.trim()) return;
    setCreatingSnapshot(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/documents/${doc.id}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, summary: snapshotSummary.trim() }),
      });
      const data = await res.json();
      if (data.success && data.version) {
        setVersions((prev) => [data.version, ...prev]);
        setSelectedVersion(data.version);
        setSnapshotSummary('');
        setShowCreateInput(false);
        setMessage({ type: 'success', text: 'Snapshot saved' });
      }
    } catch { setMessage({ type: 'error', text: 'Failed' }); }
    finally { setCreatingSnapshot(false); }
  };

  const handleRestore = async (version: DocumentVersion) => {
    if (!confirm(`Restore to version ${version.versionNumber}?`)) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/documents/${doc.id}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore', userId: currentUser.id, versionId: version.id }),
      });
      const data = await res.json();
      if (data.success && data.document) {
        setMessage({ type: 'success', text: `Restored to v${version.versionNumber}` });
        onRestoreSuccess(data.document);
        setTimeout(onClose, 600);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed' });
      }
    } catch { setMessage({ type: 'error', text: 'Network error' }); }
    finally { setLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex h-[75vh] max-h-[640px] w-full max-w-3xl overflow-hidden rounded-xl border border-tint/[0.08] bg-popover text-fg shadow-2xl">
        {/* Left panel */}
        <div className="flex w-60 flex-col border-r border-tint/[0.06] bg-card">
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="text-[14px] font-semibold text-fg">History</h2>
            <button onClick={onClose} className="text-fg-3 hover:text-fg-2"><X className="h-4 w-4" /></button>
          </div>

          {canEdit && (
            <div className="border-b border-tint/[0.06] px-3 pb-3">
              {showCreateInput ? (
                <div className="flex flex-col gap-1.5">
                  <input
                    type="text"
                    placeholder="Snapshot label..."
                    value={snapshotSummary}
                    onChange={(e) => setSnapshotSummary(e.target.value)}
                    className="rounded-md border border-tint/[0.08] bg-tint/[0.04] px-2.5 py-1.5 text-[12px] text-fg outline-none focus:border-tint/[0.15]"
                    autoFocus
                  />
                  <div className="flex gap-1">
                    <button onClick={handleCreateSnapshot} disabled={creatingSnapshot || !snapshotSummary.trim()} className="flex-1 rounded-md bg-tint/[0.08] py-1 text-[12px] font-medium text-fg hover:bg-tint/[0.12]">Save</button>
                    <button onClick={() => setShowCreateInput(false)} className="rounded-md px-2 py-1 text-[12px] text-fg-3 hover:text-fg-2">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setShowCreateInput(true)} className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-tint/[0.08] py-1.5 text-[12px] text-fg-2 hover:border-tint/[0.15] hover:text-fg">
                  <Plus className="h-3.5 w-3.5" /> Create snapshot
                </button>
              )}
            </div>
          )}

          <div className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-2">
            {versions.map((ver) => (
              <button
                key={ver.id}
                onClick={() => setSelectedVersion(ver)}
                className={`flex flex-col gap-0.5 rounded-md px-2.5 py-2 text-left transition-colors ${
                  selectedVersion?.id === ver.id ? 'bg-tint/[0.08] font-medium text-fg' : 'text-fg-2 hover:bg-tint/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium">v{ver.versionNumber}</span>
                  <span className="text-[10px] text-fg-3">
                    {new Date(ver.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-fg-3 line-clamp-1">{ver.summary || 'Auto-saved'}</p>
              </button>
            ))}
            {versions.length === 0 && !loading && (
              <p className="py-8 text-center text-[12px] text-fg-3">No versions yet</p>
            )}
          </div>
        </div>

        {/* Right preview */}
        <div className="flex flex-1 flex-col overflow-hidden bg-pg">
          {message && (
            <div className={`mx-4 mt-3 flex items-center gap-1.5 text-[12px] ${message.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
              {message.type === 'success' ? <Check className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
              <span>{message.text}</span>
            </div>
          )}

          {selectedVersion ? (
            <>
              <div className="flex items-center justify-between border-b border-tint/[0.06] bg-popover px-5 py-3">
                <div>
                  <p className="text-[13px] font-medium text-fg">{selectedVersion.title} — v{selectedVersion.versionNumber}</p>
                  <p className="text-[11px] text-fg-3">{new Date(selectedVersion.createdAt).toLocaleString()}</p>
                </div>
                {canEdit && (
                  <button onClick={() => handleRestore(selectedVersion)} disabled={loading} className="flex items-center gap-1.5 rounded-md bg-tint/[0.08] px-3 py-1.5 text-[12px] font-medium text-fg hover:bg-tint/[0.12] disabled:opacity-40">
                    <RotateCcw className="h-3.5 w-3.5" /> Restore
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <div className="ProseMirror !min-h-0 !p-0" dangerouslySetInnerHTML={{ __html: selectedVersion.contentHtml }} />
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-[12px] text-fg-3">
              Select a version to preview
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
