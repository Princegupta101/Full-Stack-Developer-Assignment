'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { X, UploadCloud, AlertCircle, Check } from 'lucide-react';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess?: (parsedDoc: { title: string; contentHtml: string }) => void;
  activeDocId?: string;
}

export default function UploadModal({ isOpen, onClose, onImportSuccess, activeDocId }: UploadModalProps) {
  const router = useRouter();
  const { currentUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) validateAndSetFile(e.dataTransfer.files[0]);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) validateAndSetFile(e.target.files[0]);
  };

  const validateAndSetFile = (file: File) => {
    setError(null);
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (['docx', 'md', 'markdown', 'txt'].includes(ext || '')) {
      setSelectedFile(file);
    } else {
      setError(`Unsupported format (.${ext}). Use .docx, .md, or .txt`);
    }
  };

  const handleUpload = async (action: 'create_doc' | 'insert_into_active') => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('ownerId', currentUser.id);
      formData.append('action', action === 'insert_into_active' ? 'parse_only' : 'create_doc');

      const res = await fetch('/api/documents/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (data.success) {
        if (action === 'insert_into_active' && onImportSuccess) {
          onImportSuccess({ title: data.data.title, contentHtml: data.data.contentHtml });
          onClose();
        } else if (data.document?.id) {
          setSuccess(`Imported "${data.document.title}"`);
          setTimeout(() => { onClose(); router.push(`/doc/${data.document.id}`); }, 500);
        }
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch {
      setError('Upload error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-tint/[0.08] bg-popover text-fg shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-[14px] font-semibold text-fg">Import file</h2>
          <button onClick={onClose} className="text-fg-3 hover:text-fg-2"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex flex-col gap-3 px-5 pb-5">
          {error && (
            <div className="flex items-center gap-2 text-[12px] text-red-500">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" /><span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-[12px] text-green-500">
              <Check className="h-3.5 w-3.5 shrink-0" /><span>{success}</span>
            </div>
          )}

          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-10 text-center transition-colors ${
              dragActive ? 'border-tint/[0.2] bg-tint/[0.04]' : 'border-tint/[0.08] hover:border-tint/[0.15] hover:bg-tint/[0.02]'
            }`}
          >
            <input ref={fileInputRef} type="file" accept=".docx,.md,.markdown,.txt" onChange={handleChange} className="hidden" />
            <UploadCloud className="mb-2 h-6 w-6 text-fg-3" />
            {selectedFile ? (
              <>
                <p className="text-[13px] font-medium text-fg">{selectedFile.name}</p>
                <p className="mt-0.5 text-[12px] text-fg-3">{(selectedFile.size / 1024).toFixed(1)} KB</p>
              </>
            ) : (
              <>
                <p className="text-[13px] text-fg-2">Drop file here or click to browse</p>
                <p className="mt-0.5 text-[12px] text-fg-3">.docx, .md, .txt</p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-tint/[0.06] px-5 py-3">
          <button onClick={onClose} className="rounded-md px-3 py-1.5 text-[13px] text-fg-3 transition-colors hover:text-fg-2">
            Cancel
          </button>
          {activeDocId && onImportSuccess && (
            <button
              onClick={() => handleUpload('insert_into_active')}
              disabled={!selectedFile || loading}
              className="rounded-md border border-tint/[0.08] bg-tint/[0.04] px-3 py-1.5 text-[13px] text-fg transition-colors hover:bg-tint/[0.08] disabled:opacity-40"
            >
              Insert into doc
            </button>
          )}
          <button
            onClick={() => handleUpload('create_doc')}
            disabled={!selectedFile || loading}
            className="rounded-md bg-tint/[0.08] px-4 py-1.5 text-[13px] font-medium text-fg transition-colors hover:bg-tint/[0.12] disabled:opacity-40"
          >
            {loading ? 'Importing...' : 'Create document'}
          </button>
        </div>
      </div>
    </div>
  );
}
