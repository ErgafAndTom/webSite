'use client';

import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';

const IMAGE_EXTS = ['jpg','jpeg','png','gif','webp','svg'];

function isImage(mimeType, fileName) {
  const ext = fileName?.split('.').pop()?.toLowerCase();
  return mimeType?.startsWith('image/') || IMAGE_EXTS.includes(ext);
}

// Компонент превью зображення з авторизацією
function ImgThumb({ fileId, mimeType }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let url;
    api.get(`/api/client-files/files/${fileId}/download`, { responseType: 'blob' })
      .then(res => {
        const blob = new Blob([res.data], { type: res.headers['content-type'] || mimeType });
        url = URL.createObjectURL(blob);
        setSrc(url);
      })
      .catch(() => setError(true));
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [fileId]);

  if (error) return <span className="text-4xl">🖼️</span>;
  if (!src) return (
    <div className="w-[72px] h-[72px] bg-gray-100 animate-pulse shrink-0" />
  );
  return (
    <img
      src={src}
      alt=""
      className="w-[72px] h-[72px] object-cover shrink-0 border border-gray-100"
      style={{ borderRadius: 2 }}
    />
  );
}

function getFileIcon(mimeType, fileName) {
  if (mimeType === 'directory') return '📁';
  if (!mimeType && !fileName) return '📎';
  const ext = fileName?.split('.').pop()?.toLowerCase();
  if (mimeType?.startsWith('image/') || IMAGE_EXTS.includes(ext)) return '🖼️';
  if (mimeType === 'application/pdf' || ext === 'pdf') return '📄';
  if (['doc','docx'].includes(ext) || mimeType?.includes('word')) return '📝';
  if (['xls','xlsx','csv'].includes(ext) || mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return '📊';
  if (['zip','rar','7z'].includes(ext)) return '📦';
  if (mimeType?.startsWith('video/') || ['mp4','mov','avi'].includes(ext)) return '🎬';
  return '📎';
}

function getFileType(mimeType, fileName) {
  if (mimeType === 'directory') return 'Папка';
  const ext = fileName?.split('.').pop()?.toUpperCase();
  return ext || '—';
}

function formatSize(size) {
  if (!size || size === 0) return '—';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('uk-UA', {
    day: '2-digit', month: '2-digit', year: '2-digit',
  });
}

const SORT_ARROW = ({ col, sortCol, sortAsc }) => {
  if (sortCol !== col) return <span style={{ opacity: 0.25, fontSize: '10px' }}>↕</span>;
  return <span style={{ color: 'var(--pp-green)', fontSize: '10px' }}>{sortAsc ? '↑' : '↓'}</span>;
};

export default function FilesPage() {
  const [userId, setUserId] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [folder, setFolder] = useState('');
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [sortCol, setSortCol] = useState('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [newFolderMode, setNewFolderMode] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const fileInputRef = useRef(null);
  const multiFileInputRef = useRef(null);
  const newFolderInputRef = useRef(null);

  useEffect(() => {
    getUser().then(u => setUserId(u?.id)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!userId) return;
    fetchFiles(userId, folder);
  }, [userId, folder]);

  const fetchFiles = (uid, currentFolder) => {
    setLoading(true);
    const params = currentFolder ? `?folder=${encodeURIComponent(currentFolder)}` : '';
    api.get(`/api/client-files/users/${uid}${params}`)
      .then(res => setFiles(Array.isArray(res.data) ? res.data : []))
      .catch(() => setFiles([]))
      .finally(() => setLoading(false));
  };

  const openFolder = (folderName) => {
    const newPath = folder ? `${folder}/${folderName}` : folderName;
    setBreadcrumb(prev => [...prev, { label: folderName, path: newPath }]);
    setFolder(newPath);
  };

  const navigateTo = (index) => {
    if (index === -1) {
      setBreadcrumb([]);
      setFolder('');
    } else {
      const crumb = breadcrumb[index];
      setBreadcrumb(prev => prev.slice(0, index + 1));
      setFolder(crumb.path);
    }
  };

  const handleUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length || !userId) return;
    setUploading(true);
    setUploadError(null);
    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        if (folder) formData.append('folder', folder);
        await api.post(`/api/client-files/users/${userId}/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      fetchFiles(userId, folder);
    } catch {
      setUploadError('Помилка завантаження. Спробуйте ще раз.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (multiFileInputRef.current) multiFileInputRef.current.value = '';
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    const name = newFolderName.trim();
    if (!name || !userId) return;
    setCreatingFolder(true);
    try {
      const body = { name };
      if (folder) body.folder = folder;
      await api.post(`/api/client-files/users/${userId}/create-folder`, body);
      setNewFolderMode(false);
      setNewFolderName('');
      fetchFiles(userId, folder);
    } catch {
      setUploadError('Помилка створення папки.');
    } finally {
      setCreatingFolder(false);
    }
  };

  const openFile = async (file) => {
    try {
      const res = await api.get(`/api/client-files/files/${file.id}/download`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: res.headers['content-type'] || file.mimeType || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      alert('Не вдалось відкрити файл');
    }
  };

  const deleteFile = async (file) => {
    const name = file.originalName || file.fileName || 'файл';
    if (!confirm(`Видалити «${name}»? Цю дію не можна скасувати.`)) return;
    setDeletingId(file.id);
    try {
      await api.delete(`/api/client-files/files/${file.id}`);
      setFiles(prev => prev.filter(f => f.id !== file.id));
    } catch {
      alert('Не вдалось видалити файл');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSort = (col) => {
    if (sortCol === col) setSortAsc(prev => !prev);
    else { setSortCol(col); setSortAsc(true); }
  };

  const sorted = [...files].sort((a, b) => {
    // Папки завжди першими
    if (a.mimeType === 'directory' && b.mimeType !== 'directory') return -1;
    if (a.mimeType !== 'directory' && b.mimeType === 'directory') return 1;

    let valA, valB;
    const nameA = a.originalName || a.fileName || '';
    const nameB = b.originalName || b.fileName || '';

    if (sortCol === 'name') {
      valA = nameA.toLowerCase();
      valB = nameB.toLowerCase();
    } else if (sortCol === 'type') {
      valA = getFileType(a.mimeType, nameA).toLowerCase();
      valB = getFileType(b.mimeType, nameB).toLowerCase();
    } else if (sortCol === 'size') {
      valA = a.size || 0;
      valB = b.size || 0;
    } else if (sortCol === 'date') {
      valA = new Date(a.createdAt || 0).getTime();
      valB = new Date(b.createdAt || 0).getTime();
    }

    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const thClass = "text-left text-sm font-semibold text-[var(--pp-grey)] uppercase tracking-wide px-3 py-2.5 select-none cursor-pointer hover:text-[var(--pp-green)] transition-colors";

  return (
    <div>
      {/* Заголовок */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-[var(--pp-dark)]">Мої файли</h2>
      </div>

      {/* Панель дій — як в ERP */}
      <div className="flex items-center gap-0 mb-4 border-b border-gray-200">
        {/* Приховані inputs */}
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        <input ref={multiFileInputRef} type="file" multiple className="hidden" onChange={handleUpload} disabled={uploading} />

        <button
          onClick={() => {
            setNewFolderMode(true);
            setNewFolderName('');
            setTimeout(() => newFolderInputRef.current?.focus(), 50);
          }}
          disabled={!userId}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--pp-grey)] border-b-2 border-transparent hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors disabled:opacity-40"
        >
          <span className="text-base leading-none">+</span> Нова папка
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || !userId}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--pp-grey)] border-b-2 border-transparent hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors disabled:opacity-40"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          {uploading ? 'Завантаження...' : 'Додати файл'}
        </button>

        <button
          onClick={() => multiFileInputRef.current?.click()}
          disabled={uploading || !userId}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--pp-grey)] border-b-2 border-transparent hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors disabled:opacity-40"
        >
          <span className="text-base leading-none">+</span> Додати файли
        </button>
      </div>

      {/* Інлайн-форма нової папки */}
      {newFolderMode && (
        <form onSubmit={handleCreateFolder} className="flex items-center gap-2 mb-3 p-2 bg-gray-50 border border-gray-200">
          <span className="text-lg">📁</span>
          <input
            ref={newFolderInputRef}
            value={newFolderName}
            onChange={e => setNewFolderName(e.target.value)}
            placeholder="Назва папки"
            className="flex-1 text-sm border border-gray-200 px-2 py-1 outline-none focus:border-[var(--pp-green)]"
          />
          <button
            type="submit"
            disabled={!newFolderName.trim() || creatingFolder}
            className="text-xs px-3 py-1 bg-[var(--pp-green)] text-white hover:opacity-90 disabled:opacity-40"
          >
            {creatingFolder ? '...' : 'Створити'}
          </button>
          <button
            type="button"
            onClick={() => { setNewFolderMode(false); setNewFolderName(''); }}
            className="text-xs px-3 py-1 border border-gray-200 text-[var(--pp-grey)] hover:border-red-300 hover:text-red-400 transition-colors"
          >
            Скасувати
          </button>
        </form>
      )}

      {uploadError && <div className="text-xs text-red-500 mb-3">{uploadError}</div>}

      {/* Хлібні крихти */}
      {(folder || breadcrumb.length > 0) && (
        <div className="flex items-center gap-1 text-sm mb-3 flex-wrap">
          <button onClick={() => navigateTo(-1)} className="text-[var(--pp-green)] hover:underline">
            Мої файли
          </button>
          {breadcrumb.map((crumb, i) => (
            <span key={crumb.path} className="flex items-center gap-1">
              <span className="text-[var(--pp-grey)]">/</span>
              <button
                onClick={() => navigateTo(i)}
                className={i === breadcrumb.length - 1
                  ? 'text-[var(--pp-dark)] font-medium'
                  : 'text-[var(--pp-green)] hover:underline'}
              >
                {crumb.label}
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Таблиця файлів */}
      {loading ? (
        <div className="text-sm text-[var(--pp-grey)] py-8 text-center">Завантаження...</div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-200">
          <div className="text-4xl mb-3">📂</div>
          <p className="text-sm text-[var(--pp-grey)]">Файлів поки немає</p>
        </div>
      ) : (
        <div className="border border-gray-200">
          {/* Заголовок таблиці */}
          <div className="grid border-b border-gray-200 bg-gray-50"
            style={{ gridTemplateColumns: '1fr 80px 90px 90px 80px 40px' }}>
            <div className={thClass} onClick={() => handleSort('name')}>
              <span className="flex items-center gap-1">
                Назва <SORT_ARROW col="name" sortCol={sortCol} sortAsc={sortAsc} />
              </span>
            </div>
            <div className={thClass} onClick={() => handleSort('type')}>
              <span className="flex items-center gap-1">
                Тип <SORT_ARROW col="type" sortCol={sortCol} sortAsc={sortAsc} />
              </span>
            </div>
            <div className={thClass} onClick={() => handleSort('size')}>
              <span className="flex items-center gap-1">
                Розмір <SORT_ARROW col="size" sortCol={sortCol} sortAsc={sortAsc} />
              </span>
            </div>
            <div className={thClass} onClick={() => handleSort('date')}>
              <span className="flex items-center gap-1">
                Дата <SORT_ARROW col="date" sortCol={sortCol} sortAsc={sortAsc} />
              </span>
            </div>
            <div className="px-3 py-2" />
            <div className="px-2 py-2" />
          </div>

          {/* Рядки файлів */}
          {sorted.map((file, idx) => {
            const name = file.originalName || file.fileName || 'Файл';
            const isDir = file.mimeType === 'directory';
            return (
              <div
                key={file.id ?? `dir-${idx}`}
                className="grid items-center border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                style={{ gridTemplateColumns: '1fr 80px 90px 90px 80px 40px' }}
              >
                {/* Назва */}
                <div className="flex items-center gap-3 px-3 py-3 min-w-0">
                  {!isDir && file.id && isImage(file.mimeType, name)
                    ? <ImgThumb fileId={file.id} mimeType={file.mimeType} />
                    : <span className="text-4xl shrink-0 leading-none w-[72px] text-center">{getFileIcon(file.mimeType, name)}</span>
                  }
                  {isDir ? (
                    <button
                      onClick={() => openFolder(file.fileName)}
                      className="text-base font-medium text-[var(--pp-green)] hover:underline text-left truncate"
                    >
                      {name}
                    </button>
                  ) : (
                    <span className="text-base text-[var(--pp-dark)] truncate">{name}</span>
                  )}
                </div>

                {/* Тип */}
                <div className="px-3 py-3 text-sm text-[var(--pp-grey)]">
                  {getFileType(file.mimeType, name)}
                </div>

                {/* Розмір */}
                <div className="px-3 py-3 text-sm text-[var(--pp-grey)]">
                  {isDir ? '—' : formatSize(file.size)}
                </div>

                {/* Дата */}
                <div className="px-3 py-3 text-sm text-[var(--pp-grey)]">
                  {formatDate(file.createdAt)}
                </div>

                {/* Дія — Відкрити */}
                <div className="px-3 py-3 flex justify-end">
                  {!isDir && file.id && (
                    <button
                      onClick={() => openFile(file)}
                      className="text-sm px-3 py-1.5 border border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors whitespace-nowrap"
                    >
                      Відкрити
                    </button>
                  )}
                </div>

                {/* Дія — Видалити */}
                <div className="px-2 py-3 flex justify-center">
                  {file.id && (
                    <button
                      onClick={() => deleteFile(file)}
                      disabled={deletingId === file.id}
                      title="Видалити"
                      className="text-gray-300 hover:text-red-500 transition-colors disabled:opacity-40"
                    >
                      {deletingId === file.id ? (
                        <span className="text-sm">…</span>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14H6L5 6"/>
                          <path d="M10 11v6M14 11v6"/>
                          <path d="M9 6V4h6v2"/>
                        </svg>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
