'use client';

import { useEffect, useState } from 'react';
import companyApi from '@/lib/companyApi';

const IMAGE_EXTS = ['jpg','jpeg','png','gif','webp','svg'];

function isImage(mimeType, fileName) {
  const ext = fileName?.split('.').pop()?.toLowerCase();
  return mimeType?.startsWith('image/') || IMAGE_EXTS.includes(ext);
}

function ImgThumb({ fileId }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let url;
    companyApi.get(`/api/client-files/files/${fileId}/download`, { responseType: 'blob' })
      .then(res => { const blob = new Blob([res.data], { type: res.headers['content-type'] }); url = URL.createObjectURL(blob); setSrc(url); })
      .catch(() => setError(true));
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [fileId]);
  if (error) return <span className="text-4xl">🖼️</span>;
  if (!src) return <div className="w-[72px] h-[72px] bg-gray-100 animate-pulse shrink-0" />;
  return <img src={src} alt="" className="w-[72px] h-[72px] object-cover shrink-0 border border-gray-100" style={{ borderRadius: 2 }} />;
}

function getFileIcon(mimeType, fileName) {
  if (mimeType === 'directory') return '📁';
  const ext = fileName?.split('.').pop()?.toLowerCase();
  if (mimeType?.startsWith('image/') || IMAGE_EXTS.includes(ext)) return '🖼️';
  if (mimeType === 'application/pdf' || ext === 'pdf') return '📄';
  if (['doc','docx'].includes(ext) || mimeType?.includes('word')) return '📝';
  if (['xls','xlsx','csv'].includes(ext) || mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return '📊';
  if (['zip','rar','7z'].includes(ext)) return '📦';
  return '📎';
}

function getFileType(mimeType, fileName) {
  const ext = fileName?.split('.').pop()?.toUpperCase();
  return ext || '—';
}

function formatSize(size) {
  if (!size) return '—';
  if (size < 1024) return `${size} B`;
  if (size < 1048576) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1048576).toFixed(1)} MB`;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

function getClientName(user) {
  if (!user) return '—';
  return [user.firstName, user.lastName, user.familyName].filter(Boolean).join(' ') || user.username || `ID ${user.id}`;
}

function ClientChip({ user }) {
  const name = getClientName(user);
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
  const tgLink = user?.telegram
    ? (user.telegram.startsWith('http') ? user.telegram : `https://t.me/${user.telegram.replace(/^@/, '')}`)
    : null;
  return (
    <div className="flex items-center gap-2 min-w-0">
      {tgLink ? (
        <a href={tgLink} target="_blank" rel="noopener noreferrer"
          className="w-7 h-7 rounded-full bg-[var(--pp-green)] flex items-center justify-center text-white text-xs font-bold shrink-0 hover:opacity-80">
          {initials}
        </a>
      ) : (
        <div className="w-7 h-7 rounded-full bg-[var(--pp-green)] flex items-center justify-center text-white text-xs font-bold shrink-0">
          {initials}
        </div>
      )}
      <div className="min-w-0">
        <div className="text-xs font-medium text-[var(--pp-dark)] truncate">{name}</div>
        {user?.phoneNumber && <div className="text-xs text-[var(--pp-grey)] truncate">{user.phoneNumber}</div>}
      </div>
    </div>
  );
}

const SORT_ARROW = ({ col, sortCol, sortAsc }) => {
  if (sortCol !== col) return <span style={{ opacity: 0.25, fontSize: '10px' }}>↕</span>;
  return <span style={{ color: 'var(--pp-green)', fontSize: '10px' }}>{sortAsc ? '↑' : '↓'}</span>;
};

export default function CompanyFilesPage() {
  const [files, setFiles]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortCol, setSortCol] = useState('date');
  const [sortAsc, setSortAsc] = useState(false);

  useEffect(() => {
    companyApi.get('/api/company-cabinet/files')
      .then(res => setFiles(Array.isArray(res.data) ? res.data : []))
      .catch(() => setFiles([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (col) => {
    if (sortCol === col) setSortAsc(p => !p);
    else { setSortCol(col); setSortAsc(true); }
  };

  const openFile = async (file) => {
    try {
      const res = await companyApi.get(`/api/client-files/files/${file.id}/download`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: res.headers['content-type'] || file.mimeType || 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch { alert('Не вдалось відкрити файл'); }
  };

  const sorted = [...files].sort((a, b) => {
    const nameA = a.originalName || a.fileName || '';
    const nameB = b.originalName || b.fileName || '';
    let valA, valB;
    if (sortCol === 'name')   { valA = nameA.toLowerCase(); valB = nameB.toLowerCase(); }
    else if (sortCol === 'type')   { valA = getFileType(a.mimeType, nameA); valB = getFileType(b.mimeType, nameB); }
    else if (sortCol === 'size')   { valA = a.size || 0; valB = b.size || 0; }
    else if (sortCol === 'date')   { valA = new Date(a.createdAt || 0).getTime(); valB = new Date(b.createdAt || 0).getTime(); }
    else if (sortCol === 'client') { valA = getClientName(a.User).toLowerCase(); valB = getClientName(b.User).toLowerCase(); }
    if (valA < valB) return sortAsc ? -1 : 1;
    if (valA > valB) return sortAsc ? 1 : -1;
    return 0;
  });

  const thClass = "text-left text-sm font-semibold text-[var(--pp-grey)] uppercase tracking-wide px-3 py-2.5 select-none cursor-pointer hover:text-[var(--pp-green)] transition-colors";

  // Grid: Назва(1fr) | Клієнт(200px) | Тип(80px) | Розмір(90px) | Дата(90px) | Дія(80px)
  const GRID = '1fr 200px 80px 90px 90px 80px';

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--pp-dark)]">Файли компанії</h2>
      </div>

      {loading ? (
        <div className="text-sm text-[var(--pp-grey)] py-8 text-center">Завантаження...</div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-200">
          <div className="text-4xl mb-3">📂</div>
          <p className="text-sm text-[var(--pp-grey)]">Файлів поки немає</p>
        </div>
      ) : (
        <div className="border border-gray-200 overflow-x-auto">
          <div className="grid border-b border-gray-200 bg-gray-50 min-w-max" style={{ gridTemplateColumns: GRID }}>
            <div className={thClass} onClick={() => handleSort('name')}>
              <span className="flex items-center gap-1">Назва <SORT_ARROW col="name" sortCol={sortCol} sortAsc={sortAsc}/></span>
            </div>
            <div className={thClass} onClick={() => handleSort('client')}>
              <span className="flex items-center gap-1">Клієнт <SORT_ARROW col="client" sortCol={sortCol} sortAsc={sortAsc}/></span>
            </div>
            <div className={thClass} onClick={() => handleSort('type')}>
              <span className="flex items-center gap-1">Тип <SORT_ARROW col="type" sortCol={sortCol} sortAsc={sortAsc}/></span>
            </div>
            <div className={thClass} onClick={() => handleSort('size')}>
              <span className="flex items-center gap-1">Розмір <SORT_ARROW col="size" sortCol={sortCol} sortAsc={sortAsc}/></span>
            </div>
            <div className={thClass} onClick={() => handleSort('date')}>
              <span className="flex items-center gap-1">Дата <SORT_ARROW col="date" sortCol={sortCol} sortAsc={sortAsc}/></span>
            </div>
            <div className="px-3 py-2" />
          </div>

          {sorted.map((file, idx) => {
            const name = file.originalName || file.fileName || 'Файл';
            return (
              <div key={file.id ?? idx}
                className="grid items-center border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors min-w-max"
                style={{ gridTemplateColumns: GRID }}>
                {/* Назва */}
                <div className="flex items-center gap-3 px-3 py-3 min-w-0">
                  {file.id && isImage(file.mimeType, name)
                    ? <ImgThumb fileId={file.id} />
                    : <span className="text-4xl shrink-0 leading-none w-[72px] text-center">{getFileIcon(file.mimeType, name)}</span>
                  }
                  <span className="text-base text-[var(--pp-dark)] truncate">{name}</span>
                </div>
                {/* Клієнт */}
                <div className="px-3 py-3">
                  <ClientChip user={file.User} />
                </div>
                {/* Тип */}
                <div className="px-3 py-3 text-sm text-[var(--pp-grey)]">{getFileType(file.mimeType, name)}</div>
                {/* Розмір */}
                <div className="px-3 py-3 text-sm text-[var(--pp-grey)]">{formatSize(file.size)}</div>
                {/* Дата */}
                <div className="px-3 py-3 text-sm text-[var(--pp-grey)]">{formatDate(file.createdAt)}</div>
                {/* Відкрити */}
                <div className="px-3 py-3 flex justify-end">
                  {file.id && (
                    <button onClick={() => openFile(file)}
                      className="text-sm px-3 py-1.5 border border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors whitespace-nowrap">
                      Відкрити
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
