'use client';

import React, { useState } from 'react';
import { User, DocumentItem, DocumentCollaborator } from '@/lib/types';
import { useAuth } from '@/lib/authContext';
import { X, Globe, Lock, UserPlus, Trash2, Copy, Check } from 'lucide-react';

interface ShareModalProps { isOpen: boolean; onClose: () => void; doc: DocumentItem; onUpdateDocument: (u: Partial<DocumentItem>) => void; }

export default function ShareModal({ isOpen, onClose, doc, onUpdateDocument }: ShareModalProps) {
  const { currentUser, allUsers } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<'editor' | 'viewer'>('editor');
  const [isPublic, setIsPublic] = useState(doc.isPublic || false);
  const [publicRole, setPublicRole] = useState<'viewer' | 'editor'>(doc.publicRole || 'viewer');
  const [collaborators, setCollaborators] = useState<DocumentCollaborator[]>(doc.collaborators || []);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  if (!isOpen) return null;
  const isOwner = doc.ownerId === currentUser.id;
  const available = allUsers.filter((u) => u.id !== doc.ownerId && !collaborators.some((c) => c.userId === u.id));

  const addCollab = async () => { if (!selectedUserId) return; setLoading(true); setMessage(null); try { const r = await fetch(`/api/documents/${doc.id}/share`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentUserId: currentUser.id, targetUserId: selectedUserId, role: selectedRole }) }); const d = await r.json(); if (d.success) { setCollaborators((p) => [...p.filter((c) => c.userId !== selectedUserId), d.collaborator]); setSelectedUserId(''); setMessage({ type: 'success', text: 'Added' }); } else setMessage({ type: 'error', text: d.error || 'Failed' }); } catch { setMessage({ type: 'error', text: 'Network error' }); } finally { setLoading(false); } };
  const removeCollab = async (uid: string) => { setLoading(true); try { const r = await fetch(`/api/documents/${doc.id}/share?currentUserId=${currentUser.id}&targetUserId=${uid}`, { method: 'DELETE' }); const d = await r.json(); if (d.success) setCollaborators((p) => p.filter((c) => c.userId !== uid)); } catch { setMessage({ type: 'error', text: 'Failed' }); } finally { setLoading(false); } };
  const togglePublic = async (pub: boolean, role: 'viewer' | 'editor') => { setIsPublic(pub); setPublicRole(role); try { const r = await fetch(`/api/documents/${doc.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUser.id, isPublic: pub, publicRole: role }) }); const d = await r.json(); if (d.success) onUpdateDocument({ isPublic: pub, publicRole: role }); } catch (e) { console.error(e); } };
  const copyLink = () => { if (typeof window !== 'undefined') { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-tint/[0.08] bg-popover shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4"><h2 className="text-[14px] font-semibold text-fg">Share</h2><button onClick={onClose} className="text-fg-3 hover:text-fg-2"><X className="h-4 w-4" /></button></div>
        <div className="flex flex-col gap-4 px-5 pb-5">
          {message && <p className={`text-[12px] ${message.type === 'success' ? 'text-green-500' : 'text-red-400'}`}>{message.text}</p>}
          {isOwner && (
            <div className="flex gap-2">
              <select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} className="flex-1 rounded-md border border-tint/[0.08] bg-tint/[0.04] px-2.5 py-1.5 text-[13px] text-fg outline-none focus:border-tint/[0.15]"><option value="">Add people...</option>{available.map((u) => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}</select>
              <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value as any)} className="rounded-md border border-tint/[0.08] bg-tint/[0.04] px-2 py-1.5 text-[13px] text-fg outline-none"><option value="editor">Editor</option><option value="viewer">Viewer</option></select>
              <button onClick={addCollab} disabled={!selectedUserId || loading} className="rounded-md bg-tint/[0.08] px-3 py-1.5 text-[13px] font-medium text-fg hover:bg-tint/[0.12] disabled:opacity-40">Add</button>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between rounded-md px-2 py-1.5">
              <div className="flex items-center gap-2.5"><div className="flex h-7 w-7 items-center justify-center rounded-full bg-el text-[11px] font-medium text-fg">{doc.owner?.avatar ? <img src={doc.owner.avatar} alt="" className="h-full w-full rounded-full object-cover" /> : (doc.owner?.name?.charAt(0) || 'O')}</div><div><p className="text-[13px] text-fg">{doc.owner?.name}</p><p className="text-[11px] text-fg-3">{doc.owner?.email}</p></div></div>
              <span className="text-[12px] text-fg-3">Owner</span>
            </div>
            {collaborators.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-tint/[0.03]">
                <div className="flex items-center gap-2.5"><div className="flex h-7 w-7 items-center justify-center rounded-full bg-el text-[11px] font-medium text-fg">{c.user?.avatar ? <img src={c.user.avatar} alt="" className="h-full w-full rounded-full object-cover" /> : (c.user?.name?.charAt(0) || 'U')}</div><div><p className="text-[13px] text-fg">{c.user?.name}</p><p className="text-[11px] text-fg-3">{c.user?.email}</p></div></div>
                <div className="flex items-center gap-2"><span className="text-[12px] text-fg-3 capitalize">{c.role}</span>{isOwner && <button onClick={() => removeCollab(c.userId)} className="p-0.5 text-fg-4 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-md border border-tint/[0.06] bg-tint/[0.02] p-3">
            <div className="flex items-center gap-2">{isPublic ? <Globe className="h-4 w-4 text-fg-2" /> : <Lock className="h-4 w-4 text-fg-3" />}<div><p className="text-[13px] text-fg">{isPublic ? 'Anyone with the link' : 'Restricted'}</p><p className="text-[11px] text-fg-3">{isPublic ? `Can ${publicRole}` : 'Only added people'}</p></div></div>
            {isOwner && <select value={isPublic ? publicRole : 'restricted'} onChange={(e) => { const v = e.target.value; v === 'restricted' ? togglePublic(false, 'viewer') : togglePublic(true, v as any); }} className="rounded-md border border-tint/[0.08] bg-tint/[0.04] px-2 py-1 text-[12px] text-fg-2 outline-none"><option value="restricted">Restricted</option><option value="viewer">Viewer</option><option value="editor">Editor</option></select>}
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-tint/[0.06] px-5 py-3">
          <button onClick={copyLink} className="flex items-center gap-1.5 text-[13px] text-fg-2 hover:text-fg">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}<span>{copied ? 'Copied' : 'Copy link'}</span></button>
          <button onClick={onClose} className="rounded-md bg-tint/[0.08] px-4 py-1.5 text-[13px] font-medium text-fg hover:bg-tint/[0.12]">Done</button>
        </div>
      </div>
    </div>
  );
}
