'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import OrderFiles from '@/components/OrderFiles';

const STATUS_MAP = {
  '0':  { label: 'Нове',        bg: 'bg-blue-50',   text: 'text-blue-600'  },
  '1':  { label: 'В роботі',    bg: 'bg-yellow-50', text: 'text-yellow-700'},
  '2':  { label: 'Виготовлено', bg: 'bg-cyan-50',   text: 'text-cyan-700'  },
  '3':  { label: 'Готове',      bg: 'bg-purple-50', text: 'text-purple-700'},
  '4':  { label: 'Видано',      bg: 'bg-green-50',  text: 'text-green-700' },
  '5':  { label: 'Завершено',   bg: 'bg-green-100', text: 'text-green-800' },
  '-1': { label: 'Скасовано',   bg: 'bg-red-50',    text: 'text-red-600'   },
};

function getPaymentBadge(order) {
  const mono     = order.Payment;          // hasOne → об'єкт або null
  const checkbox = order.Paymentts || [];  // hasMany → масив

  // Найвищий пріоритет: оплачено
  if (mono?.status === 'PAID')
    return { label: 'ІНТЕРНЕТ-ОПЛАТА', cls: 'bg-[var(--pp-green)] text-white', url: null };
  if (checkbox.some(p => ['paid','fiscalized'].includes(p.status)))
    return { label: 'ОПЛАТА КАРТКОЮ', cls: 'bg-[var(--pp-green)] text-white', url: null };

  // Очікування оплати Monobank
  if (mono?.status === 'CREATED')
    return { label: 'ОЧ-Я РАХУНОК', cls: 'bg-orange-500 text-white', url: mono.pageUrl || null };

  // Скасовано / прострочено
  if (['EXPIRED','CANCELLED','FAILED'].includes(mono?.status))
    return { label: 'ВІДМІНА', cls: 'bg-red-500 text-white', url: null };

  return null;
}

function isPaid(order) {
  return !!(order.Payment?.status === 'PAID' ||
            order.Paymentts?.some(p => ['paid','fiscalized'].includes(p.status)));
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('uk-UA', {
    day: '2-digit', month: '2-digit', year: '2-digit',
  });
}

function getOrderName(order) {
  if (order.OrderUnits?.length > 0) {
    const names = order.OrderUnits.map(u => u.name).filter(Boolean);
    if (names.length > 0) return names.slice(0, 2).join(', ') + (names.length > 2 ? '...' : '');
  }
  if (order.description) return order.description;
  return `Замовлення №${order.id}`;
}

const SortArrow = ({ col, sortCol, sortAsc }) => {
  if (sortCol !== col) return <span style={{ opacity: 0.25, fontSize: '10px' }}>↕</span>;
  return <span style={{ color: 'var(--pp-green)', fontSize: '10px' }}>{sortAsc ? '↑' : '↓'}</span>;
};

const PAGE_SIZE_OPTIONS = [50, 100, 200, 500];

function Pagination({ page, total, pageSize, onPageChange, onPageSizeChange }) {
  const totalPages = Math.ceil(total / pageSize);

  const btnClass = (active) =>
    `min-w-[36px] h-9 px-2 text-sm border transition-colors ${
      active
        ? 'border-[var(--pp-green)] bg-[var(--pp-green)] text-white font-semibold'
        : 'border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)]'
    }`;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 2 && i <= page + 2)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="flex items-center justify-between mt-4 flex-wrap gap-3">
      {/* Ліво: вибір кількості */}
      <div className="flex items-center gap-2 text-sm text-[var(--pp-grey)]">
        <span>Показувати:</span>
        {PAGE_SIZE_OPTIONS.map(size => (
          <button
            key={size}
            onClick={() => onPageSizeChange(size)}
            className={`h-8 px-3 text-sm border transition-colors ${
              pageSize === size
                ? 'border-[var(--pp-green)] bg-[var(--pp-green)] text-white font-semibold'
                : 'border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)]'
            }`}
          >
            {size}
          </button>
        ))}
      </div>

      {/* Право: навігація по сторінках */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1 flex-wrap">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="h-9 px-3 text-sm border border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ←
          </button>
          {pages.map((p, i) =>
            p === '...' ? (
              <span key={`dots-${i}`} className="h-9 px-2 flex items-center text-[var(--pp-grey)] text-sm">…</span>
            ) : (
              <button key={p} onClick={() => onPageChange(p)} className={btnClass(p === page)}>
                {p}
              </button>
            )
          )}
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className="h-9 px-3 text-sm border border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

const thClass = "text-left text-xs font-semibold text-[var(--pp-grey)] uppercase tracking-wide px-2 py-2.5 select-none cursor-pointer hover:text-[var(--pp-green)] transition-colors whitespace-nowrap";
const thNoSort = "text-left text-xs font-semibold text-[var(--pp-grey)] uppercase tracking-wide px-2 py-2.5 whitespace-nowrap";

// Колонки: № | Назва | Оплата | ТТН | Уклон | Статус | Дедлайн | Сума | Дата | Дії
const GRID = '52px 1fr 140px 120px 80px 85px 90px 100px 76px 112px';

export default function CabinetDashboard() {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [expanded, setExpanded]   = useState(null);
  const [filesOpen, setFilesOpen] = useState(null);
  const [sortCol, setSortCol]     = useState('createdAt');
  const [sortAsc, setSortAsc]     = useState(false);
  const [copied, setCopied]       = useState(null);
  const [page, setPage]           = useState(1);
  const [total, setTotal]         = useState(0);
  const [pageSize, setPageSize]   = useState(50);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get('/api/orders/my/export-excel', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }));
      const a = document.createElement('a');
      const date = new Date().toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\./g, '-');
      a.href = url;
      a.download = `zamovlennia_${date}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Помилка експорту');
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setExpanded(null);
    setFilesOpen(null);
    api.post('/api/orders/my', {
      currentPage: page,
      inPageCount: pageSize,
      columnName: { column: sortCol, reverse: !sortAsc },
    })
      .then(res => {
        setOrders(res.data?.rows || []);
        setTotal(res.data?.count || 0);
      })
      .catch(() => setError('Не вдалось завантажити замовлення'))
      .finally(() => setLoading(false));
  }, [page, sortCol, sortAsc, pageSize]);

  const handleSort = (col) => {
    if (sortCol === col) setSortAsc(p => !p);
    else { setSortCol(col); setSortAsc(true); }
    setPage(1);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setPage(1);
  };

  const copyOrder = (e, order) => {
    e.stopPropagation();
    const text = `№${order.id} — ${getOrderName(order)}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(order.id);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  const sorted = orders; // сортування на бекенді

  if (loading) return <div className="text-[var(--pp-grey)] py-8 text-center">Завантаження...</div>;
  if (error)   return <div className="text-center py-12"><div className="text-4xl mb-4">⚠️</div><p className="text-sm text-red-500">{error}</p></div>;
  if (!orders.length) return (
    <div className="text-center py-12">
      <div className="text-4xl mb-4">📭</div>
      <h3 className="text-lg font-semibold text-[var(--pp-dark)] mb-2">Замовлень поки немає</h3>
      <p className="text-sm text-[var(--pp-grey)]">Ваші замовлення будуть відображатися тут</p>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-[var(--pp-dark)]">Мої замовлення</h2>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-300 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] disabled:opacity-50 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            {exporting ? 'Експорт...' : 'Експорт'}
          </button>
        </div>
        <span className="text-sm text-[var(--pp-grey)]">
          {total} шт. · стор. {page} з {Math.ceil(total / pageSize) || 1}
        </span>
      </div>

      <div className="border border-gray-200 overflow-x-auto">
        {/* ── Заголовок ── */}
        <div className="grid bg-gray-50 border-b border-gray-200 min-w-max" style={{ gridTemplateColumns: GRID }}>
          <div className={thClass} onClick={() => handleSort('id')}>
            <span className="flex items-center gap-1">№ <SortArrow col="id" sortCol={sortCol} sortAsc={sortAsc}/></span>
          </div>
          <div className={thNoSort}>Назва</div>
          <div className={thNoSort}>Оплата</div>
          <div className={thNoSort}>ТТН</div>
          <div className={thNoSort}>Уклон</div>
          <div className={thClass} onClick={() => handleSort('status')}>
            <span className="flex items-center gap-1">Статус <SortArrow col="status" sortCol={sortCol} sortAsc={sortAsc}/></span>
          </div>
          <div className={thClass} onClick={() => handleSort('deadline')}>
            <span className="flex items-center gap-1">Дедлайн <SortArrow col="deadline" sortCol={sortCol} sortAsc={sortAsc}/></span>
          </div>
          <div className={thClass} onClick={() => handleSort('allPrice')}>
            <span className="flex items-center gap-1">Сума <SortArrow col="allPrice" sortCol={sortCol} sortAsc={sortAsc}/></span>
          </div>
          <div className={thClass} onClick={() => handleSort('createdAt')}>
            <span className="flex items-center gap-1">Дата <SortArrow col="createdAt" sortCol={sortCol} sortAsc={sortAsc}/></span>
          </div>
          <div className={thNoSort} />
        </div>

        {/* ── Рядки ── */}
        {sorted.map(order => {
          const st      = STATUS_MAP[order.status] || STATUS_MAP['0'];
          const isOpen  = expanded  === order.id;
          const isFOpen = filesOpen === order.id;
          const paid    = isPaid(order);
          const price   = order.allPrice != null ? parseFloat(order.allPrice) : null;
          const badge   = getPaymentBadge(order);
          const ttn     = order.Waybill?.intDocNumber;
          const uklon   = order.uklonData ? (() => {
            try { return typeof order.uklonData === 'string' ? JSON.parse(order.uklonData) : order.uklonData; }
            catch { return null; }
          })() : null;

          return (
            <div key={order.id} className="border-b border-gray-100 last:border-b-0 min-w-max">

              {/* Основний рядок */}
              <div
                className="grid items-center hover:bg-gray-50 transition-colors cursor-pointer"
                style={{ gridTemplateColumns: GRID }}
                onClick={() => { setExpanded(isOpen ? null : order.id); setFilesOpen(null); }}
              >
                {/* № */}
                <div className="px-2 py-3 text-sm font-bold text-[var(--pp-dark)] whitespace-nowrap">
                  №{order.id}
                </div>

                {/* Назва */}
                <div className="px-2 py-3 min-w-0">
                  <div className="text-sm text-[var(--pp-dark)] truncate max-w-xs">{getOrderName(order)}</div>
                </div>

                {/* Оплата */}
                <div className="px-2 py-2 flex items-center" onClick={e => e.stopPropagation()}>
                  {badge ? (
                    badge.url ? (
                      <a href={badge.url} target="_blank" rel="noopener noreferrer"
                        className={`text-xs px-2 py-1 font-semibold uppercase tracking-wide block text-center w-full ${badge.cls}`}>
                        {badge.label}
                      </a>
                    ) : (
                      <span className={`text-xs px-2 py-1 font-semibold uppercase tracking-wide block text-center w-full ${badge.cls}`}>
                        {badge.label}
                      </span>
                    )
                  ) : (
                    <span className="text-sm text-[var(--pp-grey)]">—</span>
                  )}
                </div>

                {/* ТТН */}
                <div className="px-2 py-3">
                  {ttn ? (
                    <a
                      href={`https://novaposhta.ua/tracking/?cargo_number=${ttn}`}
                      target="_blank" rel="noopener noreferrer"
                      className="text-xs text-[var(--pp-green)] hover:underline font-mono"
                      onClick={e => e.stopPropagation()}
                    >
                      {ttn}
                    </a>
                  ) : (
                    <span className="text-sm text-[var(--pp-grey)]">—</span>
                  )}
                </div>

                {/* Уклон */}
                <div className="px-2 py-3">
                  {uklon ? (
                    <span className="text-xs px-2 py-0.5 bg-orange-50 text-orange-600 font-medium">
                      Укл.
                    </span>
                  ) : (
                    <span className="text-sm text-[var(--pp-grey)]">—</span>
                  )}
                </div>

                {/* Статус */}
                <div className="px-2 py-3">
                  <span className={`text-xs px-2 py-0.5 whitespace-nowrap ${st.bg} ${st.text}`}>
                    {st.label}
                  </span>
                </div>

                {/* Дедлайн */}
                <div className="px-2 py-3 text-sm text-[var(--pp-grey)] whitespace-nowrap">
                  {formatDate(order.deadline)}
                </div>

                {/* Сума */}
                <div className="px-2 py-3">
                  {price != null ? (
                    <span className={`text-sm font-semibold whitespace-nowrap ${paid ? 'text-[var(--pp-green)]' : 'text-red-500'}`}>
                      {price.toFixed(0)} грн
                    </span>
                  ) : (
                    <span className="text-sm text-[var(--pp-grey)]">—</span>
                  )}
                </div>

                {/* Дата */}
                <div className="px-2 py-3 text-sm text-[var(--pp-grey)] whitespace-nowrap">
                  {formatDate(order.createdAt)}
                </div>

                {/* Дії: Файли | Копіювати | Розгорнути */}
                <div className="px-2 py-2 flex items-center gap-1.5 justify-end" onClick={e => e.stopPropagation()}>
                  {/* Файли */}
                  <button
                    onClick={e => { e.stopPropagation(); setFilesOpen(isFOpen ? null : order.id); setExpanded(null); }}
                    title="Файли"
                    className={`flex items-center gap-1 text-xs px-2 py-1 border transition-colors ${
                      isFOpen
                        ? 'border-[var(--pp-green)] bg-[var(--pp-green)] text-white'
                        : 'border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)]'
                    }`}
                  >
                    📎
                  </button>
                  {/* Калькулятор */}
                  <button
                    onClick={e => { e.stopPropagation(); /* TODO: відкрити калькулятор */ }}
                    title="Калькулятор"
                    className="text-gray-300 hover:text-[var(--pp-green)] transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="2" width="16" height="20" rx="2"/>
                      <line x1="8" y1="6" x2="16" y2="6"/>
                      <line x1="8" y1="10" x2="8" y2="10"/><line x1="12" y1="10" x2="12" y2="10"/><line x1="16" y1="10" x2="16" y2="10"/>
                      <line x1="8" y1="14" x2="8" y2="14"/><line x1="12" y1="14" x2="12" y2="14"/><line x1="16" y1="14" x2="16" y2="14"/>
                      <line x1="8" y1="18" x2="12" y2="18"/>
                    </svg>
                  </button>
                  {/* Копіювати */}
                  <button
                    onClick={e => copyOrder(e, order)}
                    title="Копіювати"
                    className={`transition-colors ${copied === order.id ? 'text-[var(--pp-green)]' : 'text-gray-300 hover:text-[var(--pp-grey)]'}`}
                  >
                    {copied === order.id ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                    )}
                  </button>
                  {/* Розгорнути */}
                  <button
                    onClick={() => { setExpanded(isOpen ? null : order.id); setFilesOpen(null); }}
                    className="text-[var(--pp-grey)] text-xs"
                  >
                    {isOpen ? '▲' : '▼'}
                  </button>
                </div>
              </div>

              {/* Деталі */}
              {isOpen && (
                <div className="border-t border-gray-100 px-4 pb-4 pt-3 bg-gray-50 space-y-3">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <div className="text-xs text-[var(--pp-grey)]">Дата створення</div>
                      <div className="font-medium text-[var(--pp-dark)]">{formatDate(order.createdAt)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--pp-grey)]">Дедлайн</div>
                      <div className="font-medium text-[var(--pp-dark)]">{formatDate(order.deadline)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--pp-grey)]">Оплата</div>
                      <div className={`font-medium ${paid ? 'text-[var(--pp-green)]' : 'text-red-500'}`}>
                        {paid ? 'Оплачено' : 'Не оплачено'}
                      </div>
                    </div>
                  </div>

                  {order.description && (
                    <div className="text-sm">
                      <div className="text-xs text-[var(--pp-grey)] mb-1">Опис</div>
                      <div className="text-[var(--pp-dark)]">{order.description}</div>
                    </div>
                  )}

                  {order.OrderUnits?.length > 0 && (
                    <div>
                      <div className="text-xs text-[var(--pp-grey)] mb-2">Позиції</div>
                      <div className="space-y-1">
                        {order.OrderUnits.map(unit => (
                          <div key={unit.idKey || unit.id} className="flex justify-between text-sm bg-white border border-gray-100 px-3 py-2">
                            <span className="text-[var(--pp-dark)]">{unit.name || '—'}</span>
                            <span className="text-[var(--pp-grey)] shrink-0 ml-4">
                              {unit.quantity} × {parseFloat(unit.priceForOneThis || 0).toFixed(0)} грн
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Файли */}
              {isFOpen && (
                <div className="border-t border-gray-100 px-4 py-4 bg-gray-50">
                  <OrderFiles orderId={order.id} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Пагінація */}
      <Pagination
        page={page}
        total={total}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
      />
    </div>
  );
}
