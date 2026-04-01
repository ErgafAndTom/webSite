'use client';

import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';

function getFileIcon(fileName) {
  if (!fileName) return '📎';
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (['jpg','jpeg','png','gif','webp','svg'].includes(ext)) return '🖼️';
  if (['pdf'].includes(ext)) return '📄';
  if (['doc','docx'].includes(ext)) return '📝';
  if (['xls','xlsx','csv'].includes(ext)) return '📊';
  if (['zip','rar','7z'].includes(ext)) return '📦';
  if (['mp4','mov','avi'].includes(ext)) return '🎬';
  return '📎';
}

function formatSize(size) {
  if (!size) return null;
  const num = parseFloat(size);
  if (isNaN(num)) return size;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / 1024 / 1024).toFixed(1)} MB`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('uk-UA', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

export default function OrderFiles({ orderId }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const fileInputRef = useRef(null);

  const fetchFiles = () => {
    setLoading(true);
    api.post(`/api/orders/${orderId}/getFiles`)
      .then(res => setFiles(Array.isArray(res.data) ? res.data : []))
      .catch(() => setFiles([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchFiles(); }, [orderId]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post(`/api/orders/${orderId}/addNewFile`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchFiles();
    } catch (err) {
      setUploadError('Помилка завантаження. Спробуйте ще раз.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      {/* Заголовок + кнопка завантаження */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-[var(--pp-grey)] uppercase tracking-wide">
          Файли {files.length > 0 && `(${files.length})`}
        </span>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="text-xs px-3 py-1 bg-[var(--pp-green)] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {uploading ? 'Завантаження...' : '+ Додати файл'}
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="text-xs text-red-500 mb-2">{uploadError}</div>
      )}

      {/* Список файлів */}
      {loading ? (
        <div className="text-xs text-[var(--pp-grey)] py-2">Завантаження файлів...</div>
      ) : files.length === 0 ? (
        <div className="text-xs text-[var(--pp-grey)] py-3 text-center border border-dashed border-gray-200">
          Файлів поки немає
        </div>
      ) : (
        <div className="space-y-1">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between bg-white border border-gray-100 px-3 py-2 hover:border-[var(--pp-green)] transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-lg shrink-0">{getFileIcon(file.fileName)}</span>
                <div className="min-w-0">
                  <div className="text-sm text-[var(--pp-dark)] truncate font-medium">
                    {file.fileName || 'Файл'}
                  </div>
                  <div className="text-xs text-[var(--pp-grey)] flex gap-2">
                    {formatSize(file.size) && <span>{formatSize(file.size)}</span>}
                    {file.createdAt && <span>{formatDate(file.createdAt)}</span>}
                    {file.createdBy?.username && <span>від {file.createdBy.username}</span>}
                  </div>
                </div>
              </div>

              {file.fileLink && (
                <a
                  href={file.fileLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 ml-3 text-xs px-2 py-1 border border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors"
                >
                  Відкрити
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
