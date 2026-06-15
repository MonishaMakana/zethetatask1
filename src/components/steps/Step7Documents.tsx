import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { UploadCloud, Trash2, FileText, ImageIcon } from 'lucide-react';
import type { LoanType, UploadedDocument } from '../../lib/types';
import { getDocumentLabel, getRequiredDocuments } from '../../lib/validation';
import { compressImage, formatFileSize } from '../../lib/utils';

interface Props {
  documents: UploadedDocument[];
  loanType: LoanType | '';
  onUpload: (doc: UploadedDocument) => void;
  onRemove: (id: string) => void;
  errors: Record<string, string>;
}

const DEFAULT_CATEGORIES = ['identity_proof', 'address_proof', 'income_proof'];

export default function Step7Documents({ documents, loanType, onUpload, onRemove, errors }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [isUploading, setIsUploading] = useState(false);

  const requiredDocs = useMemo(() => {
    if (loanType) return getRequiredDocuments(loanType);
    return DEFAULT_CATEGORIES;
  }, [loanType]);

  useEffect(() => {
    if (!requiredDocs.includes(activeCategory)) {
      setActiveCategory(requiredDocs[0]);
    }
  }, [requiredDocs, activeCategory]);

  const triggerFileInput = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await uploadFile(file, activeCategory);
    event.target.value = '';
  };

  const uploadFile = async (file: File, category: string) => {
    setIsUploading(true);
    try {
      let preview = '';
      let compressedSize = file.size;
      let fileBlob: Blob = file;

      if (file.type.startsWith('image/')) {
        const compressed = await compressImage(file, 1000, 0.75);
        fileBlob = compressed.blob;
        preview = compressed.preview;
        compressedSize = fileBlob.size;
      } else {
        preview = URL.createObjectURL(file);
      }

      const document: UploadedDocument = {
        id: `${category}-${Date.now()}`,
        name: file.name,
        type: file.type,
        size: file.size,
        compressedSize,
        preview,
        category,
        status: 'pending',
      };

      onUpload(document);
    } catch (error) {
      console.error('Upload failed', error);
    } finally {
      setIsUploading(false);
    }
  };

  const selectedDocument = documents.find((doc) => doc.category === activeCategory);

  return (
    <div className="step-enter space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Document Upload</h2>
        <p className="text-slate-500 mt-1">Upload the documents required for your selected loan type.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {requiredDocs.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`rounded-2xl border px-4 py-3 text-left transition-all ${
              activeCategory === category
                ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{getDocumentLabel(category)}</p>
                <p className="text-xs text-slate-400">{category.replace(/_/g, ' ')}</p>
              </div>
              {documents.some((doc) => doc.category === category) ? (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full px-2 py-1">Uploaded</span>
              ) : (
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 rounded-full px-2 py-1">Required</span>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Upload {getDocumentLabel(activeCategory)}</h3>
            <p className="text-sm text-slate-500">Accepted formats: PDF, JPEG, PNG. Images will be compressed automatically.</p>
          </div>
          <button
            type="button"
            onClick={triggerFileInput}
            disabled={isUploading}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UploadCloud className="w-4 h-4" />
            {isUploading ? 'Uploading...' : 'Choose File'}
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*,.pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="mt-6 space-y-4">
          {selectedDocument ? (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{selectedDocument.name}</p>
                  <p className="text-xs text-slate-500">{selectedDocument.type} · {formatFileSize(selectedDocument.compressedSize)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(selectedDocument.id)}
                  className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
              {selectedDocument.preview && (
                <div className="mt-4 grid gap-3 md:grid-cols-[100px_1fr] items-center">
                  <div className="h-24 w-full overflow-hidden rounded-3xl border border-slate-200 bg-white flex items-center justify-center">
                    {selectedDocument.type.startsWith('image/') ? (
                      <img src={selectedDocument.preview} alt={selectedDocument.name} className="h-full w-full object-contain" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <FileText className="w-8 h-8" />
                        <span className="text-xs mt-2">Preview not available</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-slate-700">Category: {getDocumentLabel(selectedDocument.category)}</p>
                    <p className="text-sm text-slate-500">Status: {selectedDocument.status}</p>
                    <p className="text-sm text-slate-500">Original size: {formatFileSize(selectedDocument.size)}</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-3xl bg-white text-blue-600">
                <ImageIcon className="w-6 h-6" />
              </div>
              Select a category and upload one document to continue.
            </div>
          )}
          {errors[activeCategory] && <p className="text-sm text-red-500">{errors[activeCategory]}</p>}
        </div>
      </div>
    </div>
  );
}
