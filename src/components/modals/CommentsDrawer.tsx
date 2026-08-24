'use client';

import React, { useState, useEffect } from 'react';
import { Comment, DocumentItem } from '@/lib/types';
import { useAuth } from '@/lib/authContext';
import { X, Send, CheckCircle2, Trash2 } from 'lucide-react';

interface CommentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  doc: DocumentItem;
}

export default function CommentsDrawer({ isOpen, onClose, doc }: CommentsDrawerProps) {
  const { currentUser } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [tab, setTab] = useState<'all' | 'open' | 'resolved'>('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) fetchComments();
  }, [isOpen, doc.id]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents/${doc.id}/comments`);
      const data = await res.json();
      if (data.success && data.comments) setComments(data.comments);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await fetch(`/api/documents/${doc.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, content: newComment.trim() }),
      });
      const data = await res.json();
      if (data.success && data.comment) {
        setComments((prev) => [...prev, data.comment]);
        setNewComment('');
      }
    } catch (err) { console.error(err); }
  };

  const handleToggleResolve = async (commentId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/documents/${doc.id}/comments`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId, isResolved: !currentStatus }),
      });
      const data = await res.json();
      if (data.success && data.comment) {
        setComments((prev) => prev.map((c) => (c.id === commentId ? data.comment : c)));
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      const res = await fetch(`/api/documents/${doc.id}/comments`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId, action: 'delete' }),
      });
      const data = await res.json();
      if (data.success) setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) { console.error(err); }
  };

  if (!isOpen) return null;

  const filtered = comments.filter((c) => {
    if (tab === 'open') return !c.isResolved;
    if (tab === 'resolved') return c.isResolved;
    return true;
  });

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-80 flex-col border-l border-tint/[0.06] bg-popover text-fg shadow-2xl">
      <div className="flex items-center justify-between border-b border-tint/[0.06] px-4 py-3">
        <h3 className="text-[13px] font-semibold text-fg">Comments</h3>
        <button onClick={onClose} className="text-fg-3 hover:text-fg-2"><X className="h-4 w-4" /></button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-tint/[0.06] px-3 py-1.5 bg-card">
        {(['all', 'open', 'resolved'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-md py-1 text-[12px] capitalize transition-colors ${
              tab === t ? 'bg-tint/[0.08] font-medium text-fg' : 'text-fg-3 hover:text-fg-2'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Comments */}
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3 bg-pg">
        {filtered.map((comment) => (
          <div
            key={comment.id}
            className={`rounded-lg border border-tint/[0.06] bg-card p-3 transition-opacity ${
              comment.isResolved ? 'opacity-50' : ''
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-el text-[9px] font-medium text-fg">
                  {comment.user?.name?.charAt(0) || 'U'}
                </div>
                <span className="text-[12px] font-medium text-fg">{comment.user?.name}</span>
                <span className="text-[10px] text-fg-3">
                  {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => handleToggleResolve(comment.id, comment.isResolved)}
                  className={`p-0.5 transition-colors ${comment.isResolved ? 'text-green-500' : 'text-fg-4 hover:text-green-500'}`}
                  title={comment.isResolved ? 'Reopen' : 'Resolve'}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </button>
                {(comment.userId === currentUser.id || doc.ownerId === currentUser.id) && (
                  <button onClick={() => handleDeleteComment(comment.id)} className="p-0.5 text-fg-4 hover:text-red-500">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-[12px] leading-relaxed text-fg-2">{comment.content}</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="py-10 text-center text-[12px] text-fg-3">No comments</p>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleAddComment} className="flex gap-1.5 border-t border-tint/[0.06] bg-card p-3">
        <input
          type="text"
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="flex-1 rounded-md border border-tint/[0.08] bg-tint/[0.04] px-2.5 py-1.5 text-[12px] text-fg placeholder-fg-3 outline-none focus:border-tint/[0.15]"
        />
        <button
          type="submit"
          disabled={!newComment.trim()}
          className="flex h-7 w-7 items-center justify-center rounded-md bg-tint/[0.08] text-fg transition-colors hover:bg-tint/[0.12] disabled:opacity-30"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
