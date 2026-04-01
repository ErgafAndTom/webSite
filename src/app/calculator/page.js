'use client';

import { useEffect, useRef, useState } from 'react';

const ARENA_BG = '#f7f5ee';

const SERVICES = [
  { id: 'bw',        name: 'Чорно-білий',    img: '/printers/ComponentTMP_0-image5.png',  color: '#3c60a6', border: '#3c60a6', r: 160 },
  { id: 'digital',   name: 'Цифровий друк',  img: '/printers/46.png',                     color: '#f5a623', border: '#f5a623', r: 215 },
  { id: 'photo',     name: 'Фото',           img: '/printers/ComponentTMP_0-image3.png',  color: '#0e935b', border: '#0e935b', r: 148 },
  { id: 'wide',      name: 'Широкий фото',   img: '/printers/ComponentTMP_0-image2.png',  color: '#ee3c23', border: '#ee3c23', r: 176 },
  { id: 'plotter',   name: 'Плоттер',        img: '/printers/ComponentTMP_0-image4.png',  color: '#6a5acd', border: '#6a5acd', r: 182 },
  { id: 'magnets',   name: 'Магніти',        img: '/printers/magnetsIcon.png',             color: '#ef7aaa', border: '#ef7aaa', r: 154 },
  { id: 'lamin',     name: 'Ламінація',      img: '/printers/Без назви-1.png',             color: '#00A8C6', border: '#00A8C6', r: 172 },
  { id: 'binding',   name: 'Брошурування',   img: '/printers/1996 (1).png',               color: '#f5a623', border: '#f5a623', r: 177 },
  { id: 'postpress', name: 'Постдрук',       img: '/printers/creo.png',                   color: '#3c60a6', border: '#3c60a6', r: 182 },
  { id: 'note',      name: 'Блокнот',        img: '/printers/group-1468.svg',             color: '#6a5acd', border: '#6a5acd', r: 134 },
  { id: 'booklet',   name: 'Буклет',         img: '/printers/evroscoba.png',              color: '#ef7aaa', border: '#ef7aaa', r: 140 },
  { id: 'mug',       name: 'Кружка',         img: '/printers/mug.png',                    color: '#ef7aaa', border: '#ef7aaa', r: 160 },
  { id: 'scans',     name: 'Сканування',     img: '/printers/scan.png',                   color: '#ee3c23', border: '#ee3c23', r: 136 },
  { id: 'delivery',  name: 'Доставка',       img: '/printers/delivery.png',               color: '#0e935b', border: '#0e935b', r: 186 },
  { id: 'factory',   name: 'Виробництво',    img: '/printers/Без назви-4.png',            color: '#f5a623', border: '#f5a623', r: 210 },
];

/* ─── constants ─── */
const NOP = 'Не потрібно';
const fmt2 = v => new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v) || 0);

const LAMIN_TYPES = [
  { key: 'з глянцевим ламінуванням',       label: 'Глянцеве' },
  { key: 'з матовим ламінуванням',          label: 'Матове' },
  { key: 'з ламінуванням SoftTouch',        label: 'SoftTouch' },
  { key: 'з холодним матовим ламінуванням', label: 'Холодне' },
];
const MAT_TABS       = ['Офісний', 'Тонкий', 'Середній', 'Цупкий', 'Самоклеючі'];
const CORNER_RADII   = ['3', '6', '8', '10', '13'];
const HOLE_DIAMS     = ['3,5 мм', '4 мм', '5 мм', '6 мм', '8 мм'];
const COUNT_1_9      = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const STATIC_PRICES  = {};
const NOTE_FRONT_TABS = ['Тонкий', 'Середній', 'Цупкий'];
const NOTE_DRUK_OPTS  = [{ key: 'Кольоровий', label: 'Кольоровий' }, { key: 'Чорнобілий', label: 'ЧБ' }, { key: NOP, label: 'Без друку' }];
const SZ_NOTE = [{ label: 'A5 (148×210 мм)', x: 148, y: 210 }, { label: 'A4 (210×297 мм)', x: 210, y: 297 }];
const SERVICE_TABS   = [
  'Зображення', 'Листівка', 'Візитка', 'Флаєр', 'Буклет',
  'Брошура', 'Картка', 'Диплом', 'Сертифікат', 'Подяка',
  'Зін', 'Презентація', 'Бланк', 'Афіша', 'Календар',
  'Плакат', 'Візуалізація', 'Меню', 'Документ', 'Бейджі', 'Холдер',
];
const VISHICHKA_TYPES = [
  { key: 'sheet_cut',    label: 'Суцільна порізка' },
  { key: 'stickerpack',  label: 'Стікерпак' },
  { key: 'single_items', label: 'Поодинокі' },
];
const WIDE_CATS  = ['Банер', 'Плівка', 'Папір', 'ПВХ'];
const DRUK_TYPES = ['Екосольвентний', 'УФ'];

/* ─── Size tables (matches ERP formats exactly) ─── */
const CUSTOM = { label: 'Задати свій розмір', custom: true };
const SZ_BW      = [{ label: 'A4 (210 x 297 мм)', x: 210, y: 297 }, { label: 'А3 (297 х 420 мм)', x: 297, y: 420 }];
const SZ_DIGITAL = [CUSTOM, { label: 'А6 (105 х 148 мм)', x: 105, y: 148 }, { label: 'A5 (148 х 210 мм)', x: 148, y: 210 }, { label: 'A4 (210 x 297 мм)', x: 210, y: 297 }, { label: 'А3 (297 х 420 мм)', x: 297, y: 420 }, { label: 'SR А3 (310 х 440 мм)', x: 310, y: 440 }, { label: '90х50 мм', x: 90, y: 50 }, { label: '85x55 мм', x: 85, y: 55 }, { label: '100х150 мм', x: 100, y: 150 }, { label: '200х100 мм', x: 200, y: 100 }, { label: '50х50 мм', x: 50, y: 50 }, { label: '60х60 мм', x: 60, y: 60 }, { label: '70х70 мм', x: 70, y: 70 }, { label: '80х80 мм', x: 80, y: 80 }, { label: '90х90 мм', x: 90, y: 90 }, { label: '100x100 мм', x: 100, y: 100 }, { label: '120х120 мм', x: 120, y: 120 }];
const SZ_PHOTO   = [CUSTOM, { label: '10×15 см', x: 100, y: 150 }, { label: '13×18 см', x: 130, y: 180 }, { label: 'Polaroid (72×86)', x: 72, y: 86 }, { label: 'A5 (148×210 мм)', x: 148, y: 210 }, { label: 'A4 (210×297 мм)', x: 210, y: 297 }, { label: 'A3 (297×420 мм)', x: 297, y: 420 }];
const SZ_MAGNETS = [CUSTOM, { label: 'A7 (75 x 105 мм)', x: 75, y: 105 }, { label: 'А6 (105 x 145 мм)', x: 105, y: 145 }, { label: '100 х 150 мм', x: 100, y: 150 }, { label: 'А5 (148 x 210 мм)', x: 148, y: 210 }, { label: 'A4 (210 x 297 мм)', x: 210, y: 297 }, { label: 'А3 (297 х 420 мм)', x: 297, y: 420 }];
const SZ_LAMIN   = [{ label: 'A5 (148×210 мм)', x: 148, y: 210 }, { label: 'A4 (210×297 мм)', x: 210, y: 297 }, { label: 'SRA3 (315×445 мм)', x: 315, y: 445 }];
const SZ_BINDING = [CUSTOM, { label: 'A5 (148×210 мм)', x: 148, y: 210 }, { label: 'A4 (210×297 мм)', x: 210, y: 297 }, { label: 'A3 (297×420 мм)', x: 297, y: 420 }];
const SZ_WIDE    = [CUSTOM, { label: 'A2 (420 x 594 мм)', x: 420, y: 594 }, { label: 'A1 (594 x 841 мм)', x: 594, y: 841 }, { label: 'A0 (841 x 1189 мм)', x: 841, y: 1189 }];
const SZ_PLOTTER = [CUSTOM, { label: 'А6 (105 х 148 мм)', x: 105, y: 148 }, { label: 'A5 (148 х 210 мм)', x: 148, y: 210 }, { label: 'A4 (210 x 297 мм)', x: 210, y: 297 }, { label: 'А3 (297 х 420 мм)', x: 297, y: 420 }, { label: 'SR А3 (310 х 440 мм)', x: 310, y: 440 }, { label: '90х50 мм', x: 90, y: 50 }, { label: '85x55 мм', x: 85, y: 55 }, { label: '100х150 мм', x: 100, y: 150 }, { label: '200х100 мм', x: 200, y: 100 }, { label: '50х50 мм', x: 50, y: 50 }, { label: '60х60 мм', x: 60, y: 60 }, { label: '70х70 мм', x: 70, y: 70 }, { label: '80х80 мм', x: 80, y: 80 }, { label: '90х90 мм', x: 90, y: 90 }, { label: '100x100 мм', x: 100, y: 100 }, { label: '120х120 мм', x: 120, y: 120 }];
const SZ_BIGOV   = [CUSTOM, { label: 'A4 (210×297 мм)', x: 210, y: 297 }, { label: 'A3 (297×420 мм)', x: 297, y: 420 }, { label: 'SRA3 (310×440 мм)', x: 310, y: 440 }];

/* ─── UI primitives ─── */
const Lbl = ({ children }) => (
  <div style={{ fontSize: 10, color: '#999', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>{children}</div>
);
const Inp = (p) => (
  <input style={{ width: '100%', border: '1px solid #e0ddd6', background: '#fff', padding: '7px 10px', fontSize: 12, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', color: '#333' }} {...p} />
);
const Sel = ({ children, ...p }) => (
  <select style={{ width: '100%', border: '1px solid #e0ddd6', background: '#fff', padding: '7px 10px', fontSize: 12, outline: 'none', boxSizing: 'border-box', cursor: 'pointer', fontFamily: 'inherit', color: '#333' }} {...p}>{children}</select>
);
const PillBtn = ({ active, color, onClick, children, sm }) => (
  <button onClick={onClick} style={{ padding: sm ? '3px 8px' : '5px 11px', fontSize: sm ? 10 : 11, fontWeight: active ? 700 : 400, border: `1px solid ${active ? color : '#ddd'}`, background: active ? color : '#fff', color: active ? '#fff' : '#777', cursor: 'pointer', outline: 'none', transition: 'all .15s', flexShrink: 0, letterSpacing: 0.3 }}>{children}</button>
);

/* ─── Size Picker (ERP style: dropdown + X×Y inputs inline) ─── */
function SizePicker({ formats, size, setSize, color }) {
  const initLabel = () => {
    if (!formats.length) return '';
    const found = formats.find(f => !f.custom && f.x === size.x && f.y === size.y);
    return found ? found.label : (formats.find(f => f.custom)?.label || formats[0].label);
  };
  const [label, setLabel]     = useState(initLabel);
  const [custom, setCustom]   = useState(() => !formats.find(f => !f.custom && f.x === size.x && f.y === size.y));
  const [open, setOpen]       = useState(false);
  const [lx, setLx]           = useState(size.x);
  const [ly, setLy]           = useState(size.y);
  const dropRef               = useRef(null);

  /* sync external size changes */
  useEffect(() => {
    setLx(size.x); setLy(size.y);
    const found = formats.find(f => !f.custom && f.x === size.x && f.y === size.y);
    if (found) { setLabel(found.label); setCustom(false); }
  }, [size.x, size.y]);

  /* close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const selectFormat = (fmt) => {
    setOpen(false);
    if (fmt.custom) {
      setLabel(fmt.label); setCustom(true);
    } else {
      setLabel(fmt.label); setCustom(false);
      setLx(fmt.x); setLy(fmt.y);
      setSize({ x: fmt.x, y: fmt.y });
    }
  };

  const onXChange = (v) => { const n = parseInt(v) || 0; setLx(n); setSize({ x: n, y: ly }); };
  const onYChange = (v) => { const n = parseInt(v) || 0; setLy(n); setSize({ x: lx, y: n }); };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      {/* dropdown trigger */}
      <div ref={dropRef} style={{ position: 'relative', flex: 1, minWidth: 0 }}>
        <div
          onClick={() => setOpen(o => !o)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #e0ddd6', background: '#fff', padding: '7px 10px', fontSize: 12, cursor: 'pointer', color: '#333', userSelect: 'none', borderBottom: `2px solid ${color}` }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 6 }}>{label || 'Виберіть розмір'}</span>
          <span style={{ color: color, fontSize: 10, flexShrink: 0 }}>▼</span>
        </div>
        {open && (
          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #e0ddd6', borderTop: 'none', zIndex: 100, maxHeight: 220, overflowY: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.12)' }}>
            {formats.map((fmt, i) => (
              <div
                key={i}
                onClick={() => selectFormat(fmt)}
                style={{ padding: '7px 10px', fontSize: 12, cursor: 'pointer', color: (!fmt.custom && fmt.x === size.x && fmt.y === size.y) || (fmt.custom && custom) ? color : '#444', background: (!fmt.custom && fmt.x === size.x && fmt.y === size.y) || (fmt.custom && custom) ? color + '15' : '#fff', fontWeight: (!fmt.custom && fmt.x === size.x && fmt.y === size.y) ? 700 : 400 }}
                onMouseEnter={e => e.currentTarget.style.background = '#f5f3ee'}
                onMouseLeave={e => e.currentTarget.style.background = (!fmt.custom && fmt.x === size.x && fmt.y === size.y) || (fmt.custom && custom) ? color + '15' : '#fff'}
              >
                {fmt.label}
              </div>
            ))}
          </div>
        )}
      </div>
      {/* X input */}
      <input
        type="number" value={lx} disabled={!custom} min={1}
        onChange={e => onXChange(e.target.value)}
        style={{ width: 54, border: '1px solid #e0ddd6', borderBottom: `2px solid ${custom ? color : '#e0ddd6'}`, background: custom ? '#fff' : '#fafaf8', padding: '7px 6px', fontSize: 12, outline: 'none', textAlign: 'center', fontFamily: 'inherit', color: '#333', flexShrink: 0 }}
      />
      <span style={{ fontSize: 11, color: '#999', flexShrink: 0 }}>x</span>
      {/* Y input */}
      <input
        type="number" value={ly} disabled={!custom} min={1}
        onChange={e => onYChange(e.target.value)}
        style={{ width: 54, border: '1px solid #e0ddd6', borderBottom: `2px solid ${custom ? color : '#e0ddd6'}`, background: custom ? '#fff' : '#fafaf8', padding: '7px 6px', fontSize: 12, outline: 'none', textAlign: 'center', fontFamily: 'inherit', color: '#333', flexShrink: 0 }}
      />
      <span style={{ fontSize: 11, color: '#999', flexShrink: 0 }}>мм</span>
    </div>
  );
}

/* Toggle section with expandable content */
const TogSection = ({ label, isOn, onToggle, color, children }) => (
  <div style={{ borderTop: '1px solid #f0ece4' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0' }}>
      <span style={{ fontSize: 11, color: '#444', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</span>
      <button
        onClick={onToggle}
        style={{ width: 38, height: 20, borderRadius: 10, border: 'none', cursor: 'pointer', padding: 0, background: isOn ? color : '#ccc', position: 'relative', transition: 'background .2s', flexShrink: 0 }}
      >
        <span style={{ position: 'absolute', top: 2, left: isOn ? 20 : 2, width: 16, height: 16, background: '#fff', borderRadius: '50%', transition: 'left .2s', display: 'block' }} />
      </button>
    </div>
    {isOn && children && (
      <div style={{ paddingLeft: 10, paddingBottom: 10, borderLeft: `2px solid ${color}40`, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {children}
      </div>
    )}
  </div>
);

/* Count pill buttons 1-9 */
const CountPills = ({ value, onChange, color }) => (
  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
    {COUNT_1_9.map(n => (
      <PillBtn key={n} active={String(value) === n} color={color} onClick={() => onChange(n)} sm>{n}</PillBtn>
    ))}
  </div>
);

/* Price breakdown line */
const PriceLine = ({ label, perUnit, cnt, total }) => {
  if ((!total && total !== 0) || (total === 0 && (!perUnit || perUnit === 0))) return null;
  return (
    <div style={{ marginBottom: 5 }}>
      <div style={{ fontSize: 9, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.4, fontWeight: 600 }}>{label}:</div>
      {perUnit != null && cnt != null
        ? <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#555' }}>
            <span style={{ opacity: .75 }}>{fmt2(perUnit)}×{cnt}арк</span>
            <span style={{ fontWeight: 700, color: '#333' }}>{fmt2(total)} грн</span>
          </div>
        : <div style={{ textAlign: 'right', fontSize: 10, fontWeight: 700, color: '#333' }}>{fmt2(total)} грн</div>
      }
    </div>
  );
};

/* ─── CalcPanel ─── */
function CalcPanel({ service, onClose }) {
  const id    = service.id;
  const color = service.border;
  const isFullUI = ['bw', 'digital'].includes(id);

  /* ── state ── */
  const [count, setCount]               = useState(1);
  const [priceData, setPriceData]       = useState(null);
  const [loading, setLoading]           = useState(false);
  const timerRef = useRef(null);

  /* size */
  const [size, setSize]                 = useState({ x: 210, y: 297 });

  /* sides & material */
  const [sides, setSides]               = useState('односторонній');
  const [matThickness, setMatThickness] = useState('Цупкий');
  const [mats, setMats]                 = useState([]);
  const [matId, setMatId]               = useState('');

  /* lamination */
  const [laminOn, setLaminOn]           = useState(false);
  const [laminType, setLaminType]       = useState(LAMIN_TYPES[0].key);
  const [laminMatId, setLaminMatId]     = useState('');
  const [laminSizes, setLaminSizes]     = useState([]);

  /* post-processing (bw, digital) */
  const [bigOn, setBigOn]               = useState(false);
  const [bigCount, setBigCount]         = useState('1');
  const [cuteOn, setCuteOn]             = useState(false);
  const [cuteLocal, setCuteLocal]       = useState({ leftTop: true, rightTop: true, rightBottom: true, leftBottom: true, radius: '6' });
  const [holesOn, setHolesOn]           = useState(false);
  const [holesCount, setHolesCount]     = useState('1');
  const [holesR, setHolesR]             = useState('5 мм');
  const [proklOn, setProklOn]           = useState(false);
  const [proklCount, setProklCount]     = useState('1');
  const [lyuvOn, setLyuvOn]             = useState(false);
  const [lyuvCount, setLyuvCount]       = useState('1');
  const [porizkaOn, setPorizkaOn]       = useState(false);

  /* service type tab */
  const [selTab, setSelTab]             = useState('Зображення');

  /* plotter (Vishichka) */
  const [vishichkaType, setVishichkaType]       = useState('sheet_cut');

  /* factory (WideFactory) */
  const [wideCategory, setWideCategory]         = useState('Банер');
  const [selectedDruk, setSelectedDruk]         = useState('Екосольвентний');
  const [luversiOn, setLuversiOn]               = useState(false);
  const [luversiCount, setLuversiCount]         = useState('4');
  const [montajnaPlivkaOn, setMontajnaPlivkaOn] = useState(false);
  const [plotterCutOn, setPlotterCutOn]         = useState(false);

  /* delivery */
  const [deliveryPrice, setDeliveryPrice]       = useState(75);

  /* photo service (+150 грн) */
  const [photoService, setPhotoService]         = useState(false);

  /* postpress (BigOvshik) design fee */
  const [designOn, setDesignOn]                 = useState(false);
  const [designPrice, setDesignPrice]           = useState(0);

  /* note/booklet */
  const [noteFrontMatType, setNoteFrontMatType] = useState('Цупкий');
  const [noteFrontDruk, setNoteFrontDruk]       = useState('Кольоровий');
  const [noteFrontDrukSides, setNoteFrontDrukSides] = useState('односторонній');
  const [noteFrontLamin, setNoteFrontLamin]     = useState(false);
  const [noteFrontMats, setNoteFrontMats]       = useState([]);
  const [noteFrontMatId, setNoteFrontMatId]     = useState('');
  const [noteBackDruk, setNoteBackDruk]         = useState(NOP);
  const [noteBackDrukSides, setNoteBackDrukSides] = useState('двосторонній');
  const [noteBackMats, setNoteBackMats]         = useState([]);
  const [noteBackMatId, setNoteBackMatId]       = useState('');
  const [noteInnerCount, setNoteInnerCount]     = useState(50);
  const [noteBindMats, setNoteBindMats]         = useState([]);
  const [noteBindMatId, setNoteBindMatId]       = useState('');

  /* ── reset on service change ── */
  useEffect(() => {
    setCount(1); setPriceData(null); setLoading(false);
    setSides('односторонній');
    setMatThickness('Цупкий'); setMats([]); setMatId('');
    setLaminOn(false); setLaminType(LAMIN_TYPES[0].key); setLaminMatId(''); setLaminSizes([]);
    setBigOn(false); setBigCount('1');
    setCuteOn(false); setCuteLocal({ leftTop: true, rightTop: true, rightBottom: true, leftBottom: true, radius: '6' });
    setHolesOn(false); setHolesCount('1'); setHolesR('5 мм');
    setProklOn(false); setProklCount('1');
    setLyuvOn(false); setLyuvCount('1');
    setPorizkaOn(false); setSelTab('Зображення');
    setVishichkaType('sheet_cut');
    setWideCategory('Банер'); setSelectedDruk('Екосольвентний');
    setLuversiOn(false); setLuversiCount('4');
    setMontajnaPlivkaOn(false); setPlotterCutOn(false);
    setDeliveryPrice(75); setPhotoService(false);
    setDesignOn(false); setDesignPrice(0);
    setNoteFrontMatType('Цупкий'); setNoteFrontDruk('Кольоровий'); setNoteFrontDrukSides('односторонній');
    setNoteFrontLamin(false); setNoteFrontMats([]); setNoteFrontMatId('');
    setNoteBackDruk(NOP); setNoteBackDrukSides('двосторонній');
    setNoteBackMats([]); setNoteBackMatId('');
    setNoteInnerCount(id === 'booklet' ? 12 : 50);
    setNoteBindMats([]); setNoteBindMatId('');
    const initSz = id === 'photo' ? { x: 100, y: 150 } : id === 'magnets' ? { x: 75, y: 105 } : ['lamin', 'bw', 'binding', 'plotter', 'mug'].includes(id) ? { x: 210, y: 297 } : ['wide', 'factory'].includes(id) ? { x: 420, y: 594 } : id === 'postpress' ? { x: 297, y: 420 } : ['note', 'booklet'].includes(id) ? { x: 148, y: 210 } : { x: 310, y: 440 };
    setSize(initSz);
  }, [id]);

  /* ── fetch dropdown materials ── */
  useEffect(() => {
    if (!['bw', 'digital', 'photo', 'magnets', 'scans', 'binding', 'wide', 'plotter', 'mug', 'factory'].includes(id)) return;
    const pref = id === 'bw' ? (size.x === 210 ? 'Офісний папір А4' : 'Офісний папір А3') : null;
    const bindThick = matThickness === 'Самоклеючі' ? 'Цупкий' : matThickness;
    const wideMatType = wideCategory === 'Папір' ? 'Папір' : wideCategory === 'ПВХ' ? 'ПВХ' : 'Плівка';
    const cfg = {
      bw:      { type: 'Папір', typeUse: 'Офісний' },
      digital: { type: matThickness === 'Самоклеючі' ? 'Плівка' : 'Папір', typeUse: matThickness },
      photo:   { type: 'Фотопапір' },
      magnets: { type: 'Магніт' },
      scans:   { type: 'Scans', thickness: 'Чашка' },
      binding: { type: 'Папір', typeUse: bindThick },
      wide:    { type: 'Плівка', typeUse: 'Широкоформат' },
      plotter: { type: 'Плівка', typeUse: 'Самоклеючі' },
      mug:     { type: 'Чашка' },
      factory: { type: wideMatType, typeUse: 'Широкоформат' },
    }[id];
    setMats([]); setMatId('');
    fetch('/calc/materials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ material: cfg, size }) })
      .then(r => r.json()).then(d => {
        const rows = d.rows || [];
        setMats(rows);
        if (rows.length > 0) {
          const preferred = pref ? rows.find(r => r.name === pref) : null;
          setMatId(String((preferred || rows[0]).id));
        }
      }).catch(() => {});
  }, [id, size, matThickness, wideCategory]);

  /* ── fetch note/booklet materials (front, back, binding) ── */
  useEffect(() => {
    if (!['note', 'booklet'].includes(id)) return;
    const sizeTypeUse = size.x <= 148 ? 'А5' : size.x <= 210 && size.y <= 297 ? 'А4' : 'А3';
    const allPapers = 2 + noteInnerCount;
    const bindThickness = allPapers <= 120 ? '<120' : '>120';
    // Fetch front materials
    fetch('/calc/materials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ material: { type: 'Папір', typeUse: noteFrontMatType }, size }) })
      .then(r => r.json()).then(d => { const rows = d.rows || []; setNoteFrontMats(rows); if (rows.length > 0 && !noteFrontMatId) setNoteFrontMatId(String(rows[0].id)); }).catch(() => {});
    // Fetch back materials (Офісний for inner pages)
    fetch('/calc/materials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ material: { type: 'Папір', typeUse: 'Офісний' }, size }) })
      .then(r => r.json()).then(d => { const rows = d.rows || []; setNoteBackMats(rows); if (rows.length > 0 && !noteBackMatId) setNoteBackMatId(String(rows[0].id)); }).catch(() => {});
    // Fetch binding materials
    fetch('/calc/materials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ material: { type: 'Перепліт', typeUse: sizeTypeUse, thickness: bindThickness }, size }) })
      .then(r => r.json()).then(d => { const rows = d.rows || []; setNoteBindMats(rows); if (rows.length > 0 && !noteBindMatId) setNoteBindMatId(String(rows[0].id)); }).catch(() => {});
  }, [id, size, noteFrontMatType, noteInnerCount]);

  /* ── fetch lamination thicknesses ── */
  useEffect(() => {
    const needsLamin = id === 'lamin' || ((isFullUI || ['binding', 'postpress', 'plotter', 'factory', 'note', 'booklet'].includes(id)) && laminOn);
    if (!needsLamin || !laminType) return;
    const isA4Office = matThickness === 'Офісний' && Math.max(size.x, size.y) <= 297;
    const laminFetchTypeUse = (id === 'digital' && !isA4Office) ? undefined : (Math.max(size.x, size.y) <= 297 ? 'А4' : 'А3');
    const laminFetchSize = laminFetchTypeUse ? size : { x: 310, y: 440 };
    fetch('/calc/materials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ material: { type: 'Ламінування', material: laminType, typeUse: laminFetchTypeUse }, size: laminFetchSize }) })
      .then(r => r.json()).then(d => {
        const rows = d.rows || [];
        setLaminSizes(rows);
        setLaminMatId(rows.length > 0 ? String(rows[0].id) : '');
      }).catch(() => {});
  }, [id, laminOn, laminType, size, matThickness]);

  /* ── fetch price ── */
  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      if (STATIC_PRICES[id] !== undefined) {
        setPriceData({ price: STATIC_PRICES[id] * count });
        return;
      }
      if ((id === 'bw' || id === 'binding') && !matId) return;

      const mat = (type, typeUse, mid) => ({ type, thickness: typeUse || '', material: '', materialId: mid || '', typeUse: typeUse || '' });
      const selMat = mats.find(m => String(m.id) === matId);
      const laminTypeUse = (id === 'digital' && matThickness === 'Офісний' && Math.max(size.x, size.y) <= 297) ? 'А4'
        : (id !== 'digital' && Math.max(size.x, size.y) <= 297) ? 'А4' : 'А3';
      const laminBody = laminOn && laminMatId
        ? { type: laminType, material: laminType, materialId: laminMatId, size: '', typeUse: laminTypeUse }
        : { type: NOP, material: '', materialId: '', size: '' };

      /* computed post-processing values */
      const bigVal    = bigOn   ? bigCount   : NOP;
      const cuteVal   = cuteOn  ? ([cuteLocal.leftTop, cuteLocal.rightTop, cuteLocal.rightBottom, cuteLocal.leftBottom].filter(Boolean).length || NOP) : NOP;
      const cuteBody  = cuteOn  ? cuteLocal  : { leftTop: false, rightTop: false, rightBottom: false, leftBottom: false, radius: '' };
      const holesVal  = holesOn ? holesCount : NOP;
      const proklVal  = proklOn ? proklCount : NOP;
      const lyuvVal   = lyuvOn  ? lyuvCount  : NOP;
      const porizkaBody = { type: porizkaOn ? 'Потрібно' : NOP };

      const baseOpts = { big: NOP, cute: NOP, cuteLocal: { leftTop: false, rightTop: false, rightBottom: false, leftBottom: false, radius: '' }, holes: NOP, holesR: '', prokleyka: NOP, lyuversy: NOP, design: NOP, porizka: { type: NOP } };

      let body = null;

      if (id === 'bw') {
        body = { type: 'SheetCutBW', size, count, material: selMat ? { type: 'Папір', thickness: 'Офісний', material: selMat.name, materialId: selMat.id, typeUse: 'Офісний' } : mat('Папір', 'Офісний', ''), color: { sides, one: '', two: '', allSidesColor: 'Чорно-білий' }, lamination: laminBody, big: bigVal, cute: cuteVal, cuteLocal: cuteBody, prokleyka: proklVal, lyuversy: lyuvVal, design: NOP, holes: holesVal, holesR: holesOn ? holesR : '', porizka: porizkaBody };
      } else if (id === 'digital') {
        const matType = matThickness === 'Самоклеючі' ? 'Плівка' : 'Папір';
        body = { type: 'SheetCut', size, count, material: selMat ? { type: matType, thickness: selMat.typeUse || matThickness, material: selMat.name, materialId: selMat.id, typeUse: selMat.typeUse || matThickness } : mat(matType, matThickness, ''), color: { sides, one: '', two: '', allSidesColor: 'CMYK' }, lamination: laminBody, big: bigVal, cute: cuteVal, cuteLocal: cuteBody, prokleyka: proklVal, lyuversy: lyuvVal, design: NOP, holes: holesVal, holesR: holesOn ? holesR : '', porizka: porizkaBody };
      } else if (id === 'photo') {
        body = { type: 'Photo', size, count, material: selMat ? { type: 'Фотопапір', thickness: '', material: selMat.name, materialId: selMat.id, typeUse: 'А3' } : mat('Фотопапір', '', ''), color: { sides: NOP, one: '', two: '', allSidesColor: 'CMYK' }, lamination: { type: NOP, material: '', size: '' }, photo: { type: photoService ? 'Потрібно' : NOP, thickness: 'Тонкий', material: '', materialId: '', typeUse: 'Тонкий', service: 'Фото' }, ...baseOpts };
      } else if (id === 'wide') {
        body = { type: 'Wide', count, size, material: selMat ? { type: 'Плівка', thickness: 'Широкоформат', material: selMat.name, materialId: selMat.id, typeUse: 'Широкоформат' } : { type: 'Плівка', thickness: 'Широкоформат', material: '', materialId: '', typeUse: 'Широкоформат' }, color: { sides: NOP, one: '', two: '', allSidesColor: 'CMYK' }, lamination: { type: NOP }, ...baseOpts };
      } else if (id === 'plotter') {
        const vishichkaObj = { type: vishichkaType, thickness: '', material: '', materialId: '', typeUse: '' };
        body = { type: 'Vishichka', count, size, material: selMat ? { type: 'Плівка', thickness: selMat.typeUse || 'Самоклеючі', material: selMat.name, materialId: selMat.id, typeUse: selMat.typeUse || 'Самоклеючі' } : { type: 'Плівка', thickness: 'Самоклеючі', material: '', materialId: '', typeUse: 'Самоклеючі' }, color: { sides, one: '', two: '', allSidesColor: 'CMYK' }, lamination: laminBody, vishichka: vishichkaObj, plivkaMontajna: montajnaPlivkaOn ? { type: 'Потрібно', material: '', materialId: '' } : { type: NOP, material: '', materialId: '' }, ...baseOpts };
      } else if (id === 'magnets') {
        body = { type: 'Magnets', size, count, material: selMat ? { type: 'Магніт', thickness: '', material: selMat.name, materialId: selMat.id } : mat('Магніт', '', ''), color: { sides: NOP, one: '', two: '', allSidesColor: 'CMYK' }, lamination: { type: NOP, material: '' }, ...baseOpts, holesR: NOP };
      } else if (id === 'lamin') {
        body = { type: 'Laminator', size, count, lamination: { type: laminType, material: laminType, materialId: laminMatId, size: '', typeUse: laminTypeUse }, material: mat(NOP, '', ''), color: { sides: NOP, one: '', two: '', allSidesColor: '' }, ...baseOpts };
      } else if (id === 'scans') {
        body = { type: 'Scans', count, size: { x: selMat?.x || 210, y: selMat?.y || 297 }, material: selMat ? { type: 'Scans', thickness: 'Чашка', material: selMat.name, materialId: selMat.id, typeUse: 'Офісний', x: selMat.x, y: selMat.y } : mat('Scans', 'Чашка', ''), lamination: { type: NOP }, color: { sides: NOP }, ...baseOpts };
      } else if (id === 'factory') {
        const fMatType = wideCategory === 'Папір' ? 'Папір' : wideCategory === 'ПВХ' ? 'ПВХ' : 'Плівка';
        const luversiBody   = luversiOn    ? { type: 'Потрібно', material: '', materialId: '', size: luversiCount, thickness: '', typeUse: '' } : { type: NOP, material: '', materialId: '', size: '' };
        const plotterCutBody= plotterCutOn ? { type: 'Потрібно', material: '', materialId: '', size: '', thickness: '', typeUse: '' }            : { type: NOP, material: '', materialId: '', size: '' };
        const montajnaBody  = montajnaPlivkaOn ? { type: 'Потрібно', material: '', materialId: '', size: '', thickness: '', typeUse: '' }         : { type: NOP, material: '', materialId: '', size: '' };
        body = { type: 'WideFactory', count, size, material: selMat ? { type: fMatType, thickness: 'Широкоформат', material: selMat.name, materialId: selMat.id, typeUse: 'Широкоформат', a: wideCategory } : { type: fMatType, thickness: 'Широкоформат', material: '', materialId: '', typeUse: 'Широкоформат', a: wideCategory }, color: { sides: NOP, one: '', two: '', allSidesColor: 'CMYK' }, lamination: laminBody, selectedDruk, luversi: luversiBody, plotterCutting: plotterCutBody, montajnaPlivka: montajnaBody, ...baseOpts };
      } else if (id === 'mug') {
        body = { type: 'Cup', count, size: { x: 0, y: 0 }, material: selMat ? { type: 'Чашка', thickness: '', material: selMat.name, materialId: selMat.id } : mat('Чашка', '', ''), color: { sides: NOP }, lamination: { type: NOP }, ...baseOpts };
      } else if (id === 'delivery') {
        body = { type: 'Delivery', count, price: Number(deliveryPrice) || 75 };
      } else if (id === 'postpress') {
        body = { type: 'BigOvshik', size, count, material: { type: NOP, material: '', materialId: '', size: '' }, color: { sides: NOP, one: '', two: '', allSidesColor: 'CMYK' }, lamination: laminBody, big: bigVal, cute: cuteVal, cuteLocal: cuteBody, holes: holesVal, holesR: holesOn ? holesR : '', prokleyka: proklVal, lyuversy: lyuvVal, design: designOn ? String(designPrice || 0) : NOP, porizka: porizkaBody };
      } else if (id === 'note' || id === 'booklet') {
        const frontMat = noteFrontMats.find(m => String(m.id) === noteFrontMatId);
        const backMat = noteBackMats.find(m => String(m.id) === noteBackMatId);
        const allPapers = 2 + noteInnerCount;
        const bindSize = allPapers <= 120 ? '<120' : '>120';
        const bindTypeUse = allPapers <= 120 ? 'Брошурування до 120 аркушів' : 'Брошурування від 120 до 280 аркушів';
        const frontLaminMatId = laminOn && laminMatId ? laminMatId : '';
        body = {
          type: 'Note', size, count,
          material: { type: NOP, thickness: '', material: '', materialId: '', typeUse: '' },
          color: { sides: NOP, one: '', two: '', allSidesColor: 'CMYK' },
          lamination: { type: NOP, material: '', materialId: '', size: '' },
          materialAndDrukFront: {
            materialAndDrukFront: 'Потрібно',
            materialType: 'Папір', materialTypeUse: noteFrontMatType,
            drukColor: noteFrontDruk, drukSides: noteFrontDrukSides, drukId: NOP,
            thickness: '', material: frontMat?.name || '', materialId: frontMat?.id || '',
            laminationType: noteFrontLamin ? laminType : NOP,
            laminationTypeUse: noteFrontLamin ? laminType : '',
            laminationmaterial: '', laminationmaterialId: frontLaminMatId,
            typeUse: '',
          },
          materialAndDrukBack: {
            materialType: 'Папір', materialTypeUse: 'Офісний',
            drukColor: noteBackDruk, drukSides: noteBackDrukSides, drukId: NOP,
            thickness: '', material: backMat?.name || '', materialId: backMat?.id || '',
            laminationType: NOP, laminationTypeUse: '', laminationmaterial: '', laminationmaterialId: '',
            typeUse: '',
            count: noteInnerCount,
          },
          materialAndDrukInBody: {
            ColorDrukMaterialType: NOP, BwDrukMaterialType: NOP, NonDrukMaterialType: NOP,
            ColorDrukMaterialTypeUse: 'Офісний', BwDrukMaterialTypeUse: 'Офісний', NonDrukMaterialTypeUse: 'Офісний',
            ColorDrukLaminationType: NOP, BwDrukLaminationType: NOP, NonDrukLaminationType: NOP,
            ColorDrukLaminationTypeUse: '', BwDrukLaminationTypeUse: '', NonDrukLaminationTypeUse: '',
            ColorDrukLaminationMaterial: NOP, BwDrukLaminationMaterial: NOP, NonDrukLaminationMaterial: NOP,
            ColorDrukLaminationMaterialId: '', BwDrukLaminationMaterialId: '', NonDrukLaminationMaterialId: '',
            ColorDrukMaterial: '', BwDrukMaterial: '', NonDrukMaterial: '',
            ColorDrukMaterialId: '', BwDrukMaterialId: '', NonDrukMaterialId: '',
            typeUse: '', colorCount: 0, bwCount: 0, nonCount: 0,
          },
          pereplet: { type: noteBindMatId ? 'Потрібно' : NOP, thickness: 'Тонкі', material: '', materialId: noteBindMatId, size: bindSize, typeUse: bindTypeUse },
          big: NOP, cute: NOP, cuteLocal: { leftTop: false, rightTop: false, rightBottom: false, leftBottom: false, radius: '' }, holes: NOP, holesR: '', prokleyka: NOP, lyuversy: NOP, design: NOP, porizka: { type: NOP },
        };
      } else if (id === 'binding') {
        const bThick = matThickness === 'Самоклеючі' ? 'Цупкий' : matThickness;
        body = { type: 'PerepletNeMet', size, count, material: selMat ? { type: 'Папір', thickness: bThick, material: selMat.name, materialId: selMat.id, typeUse: bThick } : mat('Папір', bThick, ''), color: { sides, one: '', two: '', allSidesColor: 'CMYK' }, lamination: laminBody, big: bigVal, cute: cuteVal, cuteLocal: cuteBody, prokleyka: proklVal, lyuversy: lyuvVal, design: NOP, holes: holesVal, holesR: holesOn ? holesR : '', porizka: porizkaBody };
      }

      if (!body) return;
      setLoading(true);
      try {
        const res = await fetch('/calc/pricing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const data = await res.json();
        setPriceData(data.prices || {});
      } catch {}
      setLoading(false);
    }, 350);
  }, [id, count, size, sides, laminOn, laminType, laminMatId, matId, mats,
      matThickness, bigOn, bigCount, cuteOn, cuteLocal, holesOn, holesCount, holesR,
      proklOn, proklCount, lyuvOn, lyuvCount, porizkaOn,
      vishichkaType, wideCategory, selectedDruk, luversiOn, luversiCount, montajnaPlivkaOn, plotterCutOn,
      deliveryPrice, photoService, designOn, designPrice,
      noteFrontMatType, noteFrontDruk, noteFrontDrukSides, noteFrontLamin, noteFrontMatId,
      noteBackDruk, noteBackDrukSides, noteBackMatId, noteInnerCount, noteBindMatId]);

  /* ── helpers ── */
  const sizeFormats = { bw: SZ_BW, digital: SZ_DIGITAL, photo: SZ_PHOTO, magnets: SZ_MAGNETS, lamin: SZ_LAMIN, wide: SZ_WIDE, plotter: SZ_PLOTTER, factory: SZ_WIDE, binding: SZ_BINDING, postpress: SZ_BIGOV, note: SZ_NOTE, booklet: SZ_NOTE }[id] || [];
  const totalPrice  = priceData?.price || 0;
  const sc          = Number(priceData?.sheetCount || priceData?.skolko) || 0;
  const isWide      = ['wide', 'factory', 'plotter'].includes(id);
  const hasSidebar  = isFullUI || ['photo', 'magnets', 'lamin', 'wide', 'plotter', 'scans', 'factory', 'binding', 'mug', 'delivery', 'postpress', 'note', 'booklet'].includes(id);

  /* pricing sidebar lines */
  const pricingLines = (() => {
    if (!hasSidebar) return [];
    if (isFullUI || id === 'binding') return [
      { label: 'Друк',      perUnit: priceData?.priceDrukPerSheet,      cnt: sc, total: (priceData?.priceDrukPerSheet || 0) * sc },
      { label: 'Матеріали', perUnit: priceData?.pricePaperPerSheet,      cnt: sc, total: (priceData?.pricePaperPerSheet || 0) * sc },
      { label: 'Ламінація', perUnit: priceData?.priceLaminationPerSheet, cnt: sc, total: (priceData?.priceLaminationPerSheet || 0) * sc },
      { label: 'Згинання',  perUnit: priceData?.big?.pricePerUnit,  cnt: priceData?.big?.count,  total: priceData?.big?.totalPrice },
      { label: 'Скруглення', perUnit: priceData?.cute?.pricePerUnit, cnt: priceData?.cute?.count, total: priceData?.cute?.totalPrice },
      { label: 'Отвори',    perUnit: priceData?.holes?.pricePerUnit, cnt: priceData?.holes?.count, total: priceData?.holes?.totalPrice },
      { label: 'Проклейка', perUnit: priceData?.prokleyka?.pricePerUnit, cnt: priceData?.prokleyka?.count, total: priceData?.prokleyka?.totalPrice },
      { label: 'Люверси',   perUnit: priceData?.lyuversy?.pricePerUnit,  cnt: priceData?.lyuversy?.count,  total: priceData?.lyuversy?.totalPrice },
    ];
    if (id === 'photo') {
      const psc = sc || count;
      return [
        { label: 'Матеріали', perUnit: priceData?.priceForThisUnitOfPapper, cnt: psc, total: (priceData?.priceForThisUnitOfPapper || 0) * psc },
        { label: 'Друк',      perUnit: priceData?.priceForDrukThisUnit,     cnt: psc, total: (priceData?.priceForDrukThisUnit || 0) * psc },
      ];
    }
    if (id === 'lamin') {
      const psc = sc || count;
      return [{ label: 'Ламінація', perUnit: priceData?.priceForThisUnitOfLamination, cnt: psc, total: (priceData?.priceForThisUnitOfLamination || 0) * psc }];
    }
    if (id === 'scans') {
      const psc = sc || count;
      return [{ label: 'Сканування', perUnit: priceData?.priceForThisUnitOfCup, cnt: psc, total: (priceData?.priceForThisUnitOfCup || 0) * psc }];
    }
    if (id === 'wide' || id === 'factory') return [
      { label: 'Друк',    perUnit: priceData?.priceDrukPerSheet,  cnt: sc, total: (priceData?.priceDrukPerSheet || 0) * sc },
      { label: 'Матеріал', perUnit: priceData?.pricePaperPerSheet, cnt: sc, total: (priceData?.pricePaperPerSheet || 0) * sc },
    ];
    if (id === 'plotter') return [
      { label: 'Матеріал', perUnit: priceData?.pricePaperPerSheet,  cnt: sc, total: (priceData?.pricePaperPerSheet || 0) * sc },
      { label: 'Порізка',  total: priceData?.totalVishichkaPrice },
    ];
    if (id === 'magnets') return [
      { label: 'Матеріал', total: (priceData?.pricePaperPerSheet || 0) * (Number(priceData?.allTotalSizeInM2) || 0) || totalPrice },
    ];
    if (id === 'mug') {
      const psc = sc || count;
      return [{ label: 'Кружка', perUnit: priceData?.priceForThisUnitOfCup, cnt: psc, total: (priceData?.priceForThisUnitOfCup || 0) * psc }];
    }
    if (id === 'delivery') {
      return [{ label: 'Доставка', perUnit: Number(deliveryPrice) || 75, cnt: count, total: totalPrice }];
    }
    if (id === 'postpress') return [
      { label: 'Ламінація', perUnit: priceData?.priceLaminationPerSheet, cnt: sc, total: (priceData?.priceLaminationPerSheet || 0) * sc },
      { label: 'Згинання',  perUnit: priceData?.big?.pricePerUnit,  cnt: priceData?.big?.count,  total: priceData?.big?.totalPrice },
      { label: 'Скруглення', perUnit: priceData?.cute?.pricePerUnit, cnt: priceData?.cute?.count, total: priceData?.cute?.totalPrice },
      { label: 'Отвори',    perUnit: priceData?.holes?.pricePerUnit, cnt: priceData?.holes?.count, total: priceData?.holes?.totalPrice },
      { label: 'Проклейка', perUnit: priceData?.prokleyka?.pricePerUnit, cnt: priceData?.prokleyka?.count, total: priceData?.prokleyka?.totalPrice },
      { label: 'Люверси',   perUnit: priceData?.lyuversy?.pricePerUnit,  cnt: priceData?.lyuversy?.count,  total: priceData?.lyuversy?.totalPrice },
    ];
    if (id === 'note' || id === 'booklet') {
      const scB = Number(priceData?.sheetCountBack) || 0;
      return [
        { label: 'Обкладинка', perUnit: priceData?.unitSheetPriceFront, cnt: sc, total: priceData?.totalSheetPriceFront },
        { label: 'Блок сторінок', perUnit: priceData?.unitSheetPriceBack, cnt: scB, total: priceData?.totalSheetPriceBack },
        { label: 'Палітурка', perUnit: priceData?.pricePerepletUnit, cnt: count, total: priceData?.totalPerepletPrice },
      ];
    }
    return [];
  })();

  /* ── render ── */
  return (
    <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 680, background: '#f7f5ee', borderLeft: `3px solid ${color}`, display: 'flex', flexDirection: 'column', zIndex: 20, boxShadow: '-6px 0 40px rgba(0,0,0,0.12)', animation: 'slideIn .22s ease' }}>
      <style>{`@keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}`}</style>

      {/* Header */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e3da', display: 'flex', alignItems: 'center', gap: 12, background: '#fff', flexShrink: 0 }}>
        <div style={{ width: 46, height: 46, borderRadius: '50%', flexShrink: 0, background: service.color + '22', border: `2px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <img src={service.img} alt="" style={{ width: 32, height: 32, objectFit: 'contain' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 9, color: '#bbb', textTransform: 'uppercase', letterSpacing: 1.2 }}>Калькулятор</div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#333' }}>{service.name}</div>
        </div>
        <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 20, color: '#ccc', lineHeight: 1, padding: 4 }}>✕</button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

        {/* ── Form area ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>

          {/* Count */}
          <div>
            <Lbl>Кількість (шт)</Lbl>
            <Inp type="number" min={1} value={count} onChange={e => setCount(Math.max(1, parseInt(e.target.value) || 1))} />
          </div>

          {/* Size picker (all services with formats) */}
          {sizeFormats.length > 0 && (
            <div>
              <Lbl>Розмір</Lbl>
              <SizePicker formats={sizeFormats} size={size} setSize={setSize} color={color} />
              {/* Area hint for wide-format */}
              {['wide', 'plotter', 'factory'].includes(id) && (
                <div style={{ fontSize: 10, color: '#aaa', marginTop: 4, padding: '4px 8px', background: '#fff', border: '1px solid #eee' }}>
                  Площа: <strong style={{ color: '#555' }}>{((size.x / 1000) * (size.y / 1000)).toFixed(3)} м²</strong>
                  {count > 1 && <> · Разом: <strong style={{ color: '#555' }}>{((size.x / 1000) * (size.y / 1000) * count).toFixed(3)} м²</strong></>}
                </div>
              )}
            </div>
          )}

          {/* Sides (bw, digital, binding) */}
          {(isFullUI || id === 'binding') && (
            <div>
              <Lbl>Друк</Lbl>
              <div style={{ display: 'flex', gap: 6 }}>
                <PillBtn active={sides === 'односторонній'} color={color} onClick={() => setSides('односторонній')}>Односторонній</PillBtn>
                <PillBtn active={sides === 'двосторонній'}  color={color} onClick={() => setSides('двосторонній')}>Двосторонній</PillBtn>
                <PillBtn active={sides === NOP}             color={color} onClick={() => setSides(NOP)}>Без друку</PillBtn>
              </div>
            </div>
          )}

          {/* Material dropdown (bw) */}
          {id === 'bw' && (
            <div>
              <Lbl>Папір</Lbl>
              <Sel value={matId} onChange={e => setMatId(e.target.value)} disabled={mats.length === 0}>
                {mats.length === 0
                  ? <option value="">Завантаження…</option>
                  : mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.thickness ? ` — ${m.thickness} г/м²` : ''}</option>)
                }
              </Sel>
            </div>
          )}

          {/* Material type tabs + dropdown (digital only) */}
          {id === 'digital' && (
            <div>
              <Lbl>Матеріал</Lbl>
              <div style={{ display: 'flex', gap: 4, marginBottom: 6, flexWrap: 'wrap' }}>
                {MAT_TABS.map(t => (
                  <PillBtn key={t} active={matThickness === t} color={color} onClick={() => { setMatThickness(t); setMatId(''); }}>{t}</PillBtn>
                ))}
              </div>
              <Sel value={matId} onChange={e => setMatId(e.target.value)} disabled={mats.length === 0}>
                {mats.length === 0
                  ? <option value="">Завантаження…</option>
                  : mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.thickness ? ` — ${m.thickness} г/м²` : ''}</option>)
                }
              </Sel>
            </div>
          )}

          {/* Material dropdown (photo, magnets) */}
          {['photo', 'magnets'].includes(id) && (
            <div>
              <Lbl>Матеріал</Lbl>
              <Sel value={matId} onChange={e => setMatId(e.target.value)} disabled={mats.length === 0}>
                {mats.length === 0
                  ? <option value="">Завантаження…</option>
                  : mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.thickness ? ` — ${m.thickness} г/м²` : ''}</option>)
                }
              </Sel>
            </div>
          )}

          {/* Scans format */}
          {id === 'scans' && mats.length > 0 && (
            <div>
              <Lbl>Формат сканування</Lbl>
              <Sel value={matId} onChange={e => setMatId(e.target.value)}>
                {mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.x && m.y ? ` (${m.x}×${m.y})` : ''}</option>)}
              </Sel>
            </div>
          )}

          {/* Plotter type (Vishichka) */}
          {id === 'plotter' && (
            <div>
              <Lbl>Тип порізки</Lbl>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {VISHICHKA_TYPES.map(t => (
                  <PillBtn key={t.key} active={vishichkaType === t.key} color={color} onClick={() => setVishichkaType(t.key)}>{t.label}</PillBtn>
                ))}
              </div>
            </div>
          )}

          {/* Wide factory: category + druk type + extras */}
          {id === 'factory' && (
            <>
              <div>
                <Lbl>Матеріал</Lbl>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {WIDE_CATS.map(c => <PillBtn key={c} active={wideCategory === c} color={color} onClick={() => setWideCategory(c)}>{c}</PillBtn>)}
                </div>
              </div>
              <div>
                <Lbl>Тип друку</Lbl>
                <div style={{ display: 'flex', gap: 6 }}>
                  {DRUK_TYPES.map(d => <PillBtn key={d} active={selectedDruk === d} color={color} onClick={() => setSelectedDruk(d)}>{d}</PillBtn>)}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <TogSection label="Люверси" isOn={luversiOn} onToggle={() => setLuversiOn(v => !v)} color={color}>
                  <div><Lbl>Кількість</Lbl><CountPills value={luversiCount} onChange={setLuversiCount} color={color} /></div>
                </TogSection>
                <TogSection label="Плоттерна порізка" isOn={plotterCutOn} onToggle={() => setPlotterCutOn(v => !v)} color={color} />
                <TogSection label="Монтажна плівка"   isOn={montajnaPlivkaOn} onToggle={() => setMontajnaPlivkaOn(v => !v)} color={color} />
              </div>
            </>
          )}

          {/* Wide material dropdown */}
          {id === 'wide' && mats.length > 0 && (
            <div>
              <Lbl>Матеріал</Lbl>
              <Sel value={matId} onChange={e => setMatId(e.target.value)}>
                {mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}</option>)}
              </Sel>
            </div>
          )}

          {/* Plotter: material + sides + lamination + mounting film */}
          {id === 'plotter' && (
            <>
              {mats.length > 0 && (
                <div>
                  <Lbl>Матеріал</Lbl>
                  <Sel value={matId} onChange={e => setMatId(e.target.value)}>
                    {mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}</option>)}
                  </Sel>
                </div>
              )}
              <div>
                <Lbl>Друк</Lbl>
                <div style={{ display: 'flex', gap: 6 }}>
                  <PillBtn active={sides === 'односторонній'} color={color} onClick={() => setSides('односторонній')}>Односторонній</PillBtn>
                  <PillBtn active={sides === 'двосторонній'}  color={color} onClick={() => setSides('двосторонній')}>Двосторонній</PillBtn>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <TogSection label="Ламінування" isOn={laminOn} onToggle={() => { setLaminOn(v => !v); setLaminMatId(''); }} color={color}>
                  <div><Lbl>Тип</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{LAMIN_TYPES.map(lt => <PillBtn key={lt.key} active={laminType === lt.key} color={color} sm onClick={() => { setLaminType(lt.key); setLaminMatId(''); }}>{lt.label}</PillBtn>)}</div></div>
                  {laminSizes.length > 0 && <div><Lbl>Товщина (мкм)</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{laminSizes.map(s => <PillBtn key={s.id} active={laminMatId === String(s.id)} color={color} sm onClick={() => setLaminMatId(String(s.id))}>{s.thickness}</PillBtn>)}</div></div>}
                </TogSection>
                <TogSection label="Монтажна плівка" isOn={montajnaPlivkaOn} onToggle={() => setMontajnaPlivkaOn(v => !v)} color={color} />
              </div>
            </>
          )}

          {/* Factory material dropdown */}
          {id === 'factory' && mats.length > 0 && (
            <div>
              <Lbl>Матеріал ({wideCategory})</Lbl>
              <Sel value={matId} onChange={e => setMatId(e.target.value)}>
                {mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}</option>)}
              </Sel>
            </div>
          )}

          {/* Factory lamination */}
          {id === 'factory' && (
            <TogSection label="Ламінування" isOn={laminOn} onToggle={() => { setLaminOn(v => !v); setLaminMatId(''); }} color={color}>
              <div><Lbl>Тип</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{LAMIN_TYPES.map(lt => <PillBtn key={lt.key} active={laminType === lt.key} color={color} sm onClick={() => { setLaminType(lt.key); setLaminMatId(''); }}>{lt.label}</PillBtn>)}</div></div>
              {laminSizes.length > 0 && <div><Lbl>Товщина (мкм)</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{laminSizes.map(s => <PillBtn key={s.id} active={laminMatId === String(s.id)} color={color} sm onClick={() => setLaminMatId(String(s.id))}>{s.thickness}</PillBtn>)}</div></div>}
            </TogSection>
          )}

          {/* Mug type dropdown */}
          {id === 'mug' && (
            <div>
              <Lbl>Тип кружки</Lbl>
              <Sel value={matId} onChange={e => setMatId(e.target.value)} disabled={mats.length === 0}>
                {mats.length === 0
                  ? <option value="">Завантаження…</option>
                  : mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.thickness ? ` — ${m.thickness}` : ''}</option>)
                }
              </Sel>
            </div>
          )}

          {/* Delivery price input */}
          {id === 'delivery' && (
            <div>
              <Lbl>Ціна за одиницю (грн)</Lbl>
              <Inp type="number" min={0} value={deliveryPrice} onChange={e => setDeliveryPrice(e.target.value)} />
            </div>
          )}

          {/* Photo service toggle */}
          {id === 'photo' && (
            <TogSection label="Послуга друку фото (+150 грн)" isOn={photoService} onToggle={() => setPhotoService(v => !v)} color={color} />
          )}

          {/* Note/Booklet — full calculator */}
          {['note', 'booklet'].includes(id) && (
            <>
              {/* Front cover */}
              <div style={{ borderTop: `2px solid ${color}`, paddingTop: 8 }}>
                <Lbl>Обкладинка (лицьова)</Lbl>
                <div style={{ display: 'flex', gap: 4, marginBottom: 6, flexWrap: 'wrap' }}>
                  {NOTE_FRONT_TABS.map(t => (
                    <PillBtn key={t} active={noteFrontMatType === t} color={color} onClick={() => { setNoteFrontMatType(t); setNoteFrontMatId(''); }}>{t}</PillBtn>
                  ))}
                </div>
                {noteFrontMats.length > 0 && (
                  <Sel value={noteFrontMatId} onChange={e => setNoteFrontMatId(e.target.value)}>
                    {noteFrontMats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.thickness ? ` — ${m.thickness} г/м²` : ''}</option>)}
                  </Sel>
                )}
                <div style={{ marginTop: 6 }}>
                  <Lbl>Друк обкладинки</Lbl>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {NOTE_DRUK_OPTS.map(d => (
                      <PillBtn key={d.key} active={noteFrontDruk === d.key} color={color} onClick={() => setNoteFrontDruk(d.key)}>{d.label}</PillBtn>
                    ))}
                  </div>
                </div>
                {noteFrontDruk !== NOP && (
                  <div style={{ marginTop: 6 }}>
                    <Lbl>Сторони друку</Lbl>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <PillBtn active={noteFrontDrukSides === 'односторонній'} color={color} sm onClick={() => setNoteFrontDrukSides('односторонній')}>Одна</PillBtn>
                      <PillBtn active={noteFrontDrukSides === 'двосторонній'}  color={color} sm onClick={() => setNoteFrontDrukSides('двосторонній')}>Дві</PillBtn>
                    </div>
                  </div>
                )}
                <div style={{ marginTop: 6 }}>
                  <TogSection label="Ламінація обкладинки" isOn={noteFrontLamin} onToggle={() => { setNoteFrontLamin(v => !v); setLaminOn(v => !v); setLaminMatId(''); }} color={color}>
                    <div><Lbl>Тип</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{LAMIN_TYPES.map(lt => <PillBtn key={lt.key} active={laminType === lt.key} color={color} sm onClick={() => { setLaminType(lt.key); setLaminMatId(''); }}>{lt.label}</PillBtn>)}</div></div>
                    {laminSizes.length > 0 && <div><Lbl>Товщина (мкм)</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{laminSizes.map(s => <PillBtn key={s.id} active={laminMatId === String(s.id)} color={color} sm onClick={() => setLaminMatId(String(s.id))}>{s.thickness}</PillBtn>)}</div></div>}
                  </TogSection>
                </div>
              </div>

              {/* Inner pages */}
              <div style={{ borderTop: `1px solid ${color}40`, paddingTop: 8 }}>
                <Lbl>Сторінки блоку</Lbl>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Inp type="number" min={1} value={noteInnerCount} onChange={e => setNoteInnerCount(Math.max(1, parseInt(e.target.value) || 1))} style={{ width: 80 }} />
                  <span style={{ fontSize: 10, color: '#999' }}>аркушів ({noteInnerCount * 2} стор.)</span>
                </div>
                {noteBackMats.length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    <Lbl>Папір блоку</Lbl>
                    <Sel value={noteBackMatId} onChange={e => setNoteBackMatId(e.target.value)}>
                      {noteBackMats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.thickness ? ` — ${m.thickness} г/м²` : ''}</option>)}
                    </Sel>
                  </div>
                )}
                <div style={{ marginTop: 6 }}>
                  <Lbl>Друк блоку</Lbl>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {NOTE_DRUK_OPTS.map(d => (
                      <PillBtn key={d.key} active={noteBackDruk === d.key} color={color} onClick={() => setNoteBackDruk(d.key)}>{d.label}</PillBtn>
                    ))}
                  </div>
                </div>
                {noteBackDruk !== NOP && (
                  <div style={{ marginTop: 6 }}>
                    <Lbl>Сторони друку блоку</Lbl>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <PillBtn active={noteBackDrukSides === 'односторонній'} color={color} sm onClick={() => setNoteBackDrukSides('односторонній')}>Одна</PillBtn>
                      <PillBtn active={noteBackDrukSides === 'двосторонній'}  color={color} sm onClick={() => setNoteBackDrukSides('двосторонній')}>Дві</PillBtn>
                    </div>
                  </div>
                )}
              </div>

              {/* Binding */}
              <div style={{ borderTop: `1px solid ${color}40`, paddingTop: 8 }}>
                <Lbl>Палітурка</Lbl>
                <Sel value={noteBindMatId} onChange={e => setNoteBindMatId(e.target.value)} disabled={noteBindMats.length === 0}>
                  {noteBindMats.length === 0
                    ? <option value="">Завантаження…</option>
                    : noteBindMats.map(m => <option key={m.id} value={String(m.id)}>{m.name}</option>)
                  }
                </Sel>
              </div>
            </>
          )}

          {/* Postpress (BigOvshik) — all post-processing toggles */}
          {id === 'postpress' && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <TogSection label="Ламінування" isOn={laminOn} onToggle={() => { setLaminOn(v => !v); setLaminMatId(''); }} color={color}>
                <div><Lbl>Тип</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{LAMIN_TYPES.map(lt => <PillBtn key={lt.key} active={laminType === lt.key} color={color} sm onClick={() => { setLaminType(lt.key); setLaminMatId(''); }}>{lt.label}</PillBtn>)}</div></div>
                {laminSizes.length > 0 && <div><Lbl>Товщина (мкм)</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{laminSizes.map(s => <PillBtn key={s.id} active={laminMatId === String(s.id)} color={color} sm onClick={() => setLaminMatId(String(s.id))}>{s.thickness}</PillBtn>)}</div></div>}
              </TogSection>

              <TogSection label="Згинання" isOn={bigOn} onToggle={() => setBigOn(v => !v)} color={color}>
                <div><Lbl>Кількість згинів</Lbl><CountPills value={bigCount} onChange={setBigCount} color={color} /></div>
              </TogSection>

              <TogSection label="Скруглення кутів" isOn={cuteOn} onToggle={() => { if (!cuteOn) setCuteLocal({ leftTop: true, rightTop: true, rightBottom: true, leftBottom: true, radius: '6' }); setCuteOn(v => !v); }} color={color}>
                <div>
                  <Lbl>Кути</Lbl>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                    {[{ key: 'leftTop', label: '↖ Ліво-верх' }, { key: 'rightTop', label: '↗ Право-верх' }, { key: 'leftBottom', label: '↙ Ліво-низ' }, { key: 'rightBottom', label: '↘ Право-низ' }].map(({ key, label }) => (
                      <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#555', cursor: 'pointer' }}>
                        <input type="checkbox" checked={cuteLocal[key]} onChange={e => setCuteLocal(prev => ({ ...prev, [key]: e.target.checked }))} />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
                <div><Lbl>Радіус (мм)</Lbl><div style={{ display: 'flex', gap: 4 }}>{CORNER_RADII.map(r => <PillBtn key={r} active={cuteLocal.radius === r} color={color} sm onClick={() => setCuteLocal(prev => ({ ...prev, radius: r }))}>{r}</PillBtn>)}</div></div>
              </TogSection>

              <TogSection label="Свердління отворів" isOn={holesOn} onToggle={() => { if (!holesOn) setHolesR('5 мм'); setHolesOn(v => !v); }} color={color}>
                <div><Lbl>Кількість отворів</Lbl><CountPills value={holesCount} onChange={setHolesCount} color={color} /></div>
                <div><Lbl>Діаметр</Lbl><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{HOLE_DIAMS.map(d => <PillBtn key={d} active={holesR === d} color={color} sm onClick={() => setHolesR(d)}>{d}</PillBtn>)}</div></div>
              </TogSection>

              <TogSection label="Проклейка" isOn={proklOn} onToggle={() => setProklOn(v => !v)} color={color}>
                <div><Lbl>Кількість сторін</Lbl><CountPills value={proklCount} onChange={setProklCount} color={color} /></div>
              </TogSection>

              <TogSection label="Люверси" isOn={lyuvOn} onToggle={() => setLyuvOn(v => !v)} color={color}>
                <div><Lbl>Кількість</Lbl><CountPills value={lyuvCount} onChange={setLyuvCount} color={color} /></div>
              </TogSection>

              <TogSection label="Порізка" isOn={porizkaOn} onToggle={() => setPorizkaOn(v => !v)} color={color} />

              <TogSection label="Дизайн" isOn={designOn} onToggle={() => setDesignOn(v => !v)} color={color}>
                <div><Lbl>Вартість (грн)</Lbl><Inp type="number" min={0} value={designPrice} onChange={e => setDesignPrice(e.target.value)} /></div>
              </TogSection>
            </div>
          )}

          {/* Binding material selector */}
          {id === 'binding' && (
            <div>
              <Lbl>Папір</Lbl>
              <div style={{ display: 'flex', gap: 4, marginBottom: 6, flexWrap: 'wrap' }}>
                {MAT_TABS.filter(t => t !== 'Самоклеючі').map(t => (
                  <PillBtn key={t} active={matThickness === t} color={color} onClick={() => { setMatThickness(t); setMatId(''); }}>{t}</PillBtn>
                ))}
              </div>
              <Sel value={matId} onChange={e => setMatId(e.target.value)} disabled={mats.length === 0}>
                {mats.length === 0
                  ? <option value="">Завантаження…</option>
                  : mats.map(m => <option key={m.id} value={String(m.id)}>{m.name}{m.thickness ? ` — ${m.thickness} г/м²` : ''}</option>)
                }
              </Sel>
            </div>
          )}

          {/* Lamination standalone (lamin service) */}
          {id === 'lamin' && (
            <>
              <div>
                <Lbl>Тип ламінації</Lbl>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {LAMIN_TYPES.map(lt => (
                    <PillBtn key={lt.key} active={laminType === lt.key} color={color} onClick={() => { setLaminType(lt.key); setLaminMatId(''); }}>{lt.label}</PillBtn>
                  ))}
                </div>
              </div>
              {laminSizes.length > 0 && (
                <div>
                  <Lbl>Товщина плівки</Lbl>
                  <Sel value={laminMatId} onChange={e => setLaminMatId(e.target.value)}>
                    {laminSizes.map(s => <option key={s.id} value={String(s.id)}>{s.thickness} мкм</option>)}
                  </Sel>
                </div>
              )}
            </>
          )}

          {/* ── Post-processing toggles (bw, digital, binding) ── */}
          {(isFullUI || id === 'binding') && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>

              {/* Ламінування */}
              <TogSection
                label="Ламінування"
                isOn={laminOn}
                onToggle={() => { setLaminOn(v => !v); setLaminMatId(''); }}
                color={color}
              >
                <div>
                  <Lbl>Тип</Lbl>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {LAMIN_TYPES.map(lt => (
                      <PillBtn key={lt.key} active={laminType === lt.key} color={color} sm onClick={() => { setLaminType(lt.key); setLaminMatId(''); }}>{lt.label}</PillBtn>
                    ))}
                  </div>
                </div>
                {laminSizes.length > 0 && (
                  <div>
                    <Lbl>Товщина (мкм)</Lbl>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {laminSizes.map(s => (
                        <PillBtn key={s.id} active={laminMatId === String(s.id)} color={color} sm onClick={() => setLaminMatId(String(s.id))}>{s.thickness}</PillBtn>
                      ))}
                    </div>
                  </div>
                )}
              </TogSection>

              {/* Згинання, Скруглення, Отвори, Проклейка, Люверси, Порізка — тільки для digital та binding */}
              {id !== 'bw' && <>
                <TogSection label="Згинання" isOn={bigOn} onToggle={() => setBigOn(v => !v)} color={color}>
                  <div>
                    <Lbl>Кількість згинів</Lbl>
                    <CountPills value={bigCount} onChange={setBigCount} color={color} />
                  </div>
                </TogSection>

                <TogSection
                  label="Скруглення кутів"
                  isOn={cuteOn}
                  onToggle={() => { if (!cuteOn) setCuteLocal({ leftTop: true, rightTop: true, rightBottom: true, leftBottom: true, radius: '6' }); setCuteOn(v => !v); }}
                  color={color}
                >
                  <div>
                    <Lbl>Кути</Lbl>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                      {[
                        { key: 'leftTop',     label: '↖ Ліво-верх' },
                        { key: 'rightTop',    label: '↗ Право-верх' },
                        { key: 'leftBottom',  label: '↙ Ліво-низ' },
                        { key: 'rightBottom', label: '↘ Право-низ' },
                      ].map(({ key, label }) => (
                        <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: '#555', cursor: 'pointer' }}>
                          <input type="checkbox" checked={cuteLocal[key]} onChange={e => setCuteLocal(prev => ({ ...prev, [key]: e.target.checked }))} />
                          {label}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Lbl>Радіус (мм)</Lbl>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {CORNER_RADII.map(r => (
                        <PillBtn key={r} active={cuteLocal.radius === r} color={color} sm onClick={() => setCuteLocal(prev => ({ ...prev, radius: r }))}>{r}</PillBtn>
                      ))}
                    </div>
                  </div>
                </TogSection>

                <TogSection
                  label="Свердління отворів"
                  isOn={holesOn}
                  onToggle={() => { if (!holesOn) setHolesR('5 мм'); setHolesOn(v => !v); }}
                  color={color}
                >
                  <div>
                    <Lbl>Кількість отворів</Lbl>
                    <CountPills value={holesCount} onChange={setHolesCount} color={color} />
                  </div>
                  <div>
                    <Lbl>Діаметр</Lbl>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {HOLE_DIAMS.map(d => (
                        <PillBtn key={d} active={holesR === d} color={color} sm onClick={() => setHolesR(d)}>{d}</PillBtn>
                      ))}
                    </div>
                  </div>
                </TogSection>

                <TogSection label="Проклейка" isOn={proklOn} onToggle={() => setProklOn(v => !v)} color={color}>
                  <div>
                    <Lbl>Кількість сторін</Lbl>
                    <CountPills value={proklCount} onChange={setProklCount} color={color} />
                  </div>
                </TogSection>

                <TogSection label="Люверси" isOn={lyuvOn} onToggle={() => setLyuvOn(v => !v)} color={color}>
                  <div>
                    <Lbl>Кількість</Lbl>
                    <CountPills value={lyuvCount} onChange={setLyuvCount} color={color} />
                  </div>
                </TogSection>

                <TogSection label="Порізка" isOn={porizkaOn} onToggle={() => setPorizkaOn(v => !v)} color={color} />
              </>}

            </div>
          )}
        </div>

        {/* ── Pricing sidebar ── */}
        {hasSidebar && (
          <div style={{ width: 195, borderLeft: '1px solid #e5e3da', overflowY: 'auto', padding: '12px 10px', background: '#fff', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 9, color: '#bbb', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Орієнтовна вартість</div>
            {loading
              ? <div style={{ color: '#ccc', fontSize: 13, textAlign: 'center', marginTop: 20 }}>…</div>
              : <>
                  {pricingLines.map((line, i) => (
                    <PriceLine key={i} label={line.label} perUnit={line.perUnit} cnt={line.cnt} total={line.total} />
                  ))}
                  {(priceData?.porizka || 0) > 0 && (
                    <div style={{ marginBottom: 5 }}>
                      <div style={{ fontSize: 9, color: '#aaa', textTransform: 'uppercase', letterSpacing: 0.4, fontWeight: 600 }}>Порізка:</div>
                      <div style={{ textAlign: 'right', fontSize: 10, fontWeight: 700, color: '#333' }}>{fmt2(priceData.porizka)} грн</div>
                    </div>
                  )}
                  <div style={{ borderTop: '1px solid #eee', marginTop: 8, paddingTop: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: 9, color: '#999', textTransform: 'uppercase', letterSpacing: 0.5 }}>Всього</span>
                      <span style={{ fontSize: 20, fontWeight: 900, color: '#0e935b' }}>{Math.round(totalPrice)}<span style={{ fontSize: 11, marginLeft: 2 }}>грн</span></span>
                    </div>
                  </div>
                  {totalPrice > 0 && (
                    <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#aaa' }}>
                        <span>За 1 виріб</span>
                        <span style={{ fontWeight: 600, color: '#555' }}>{fmt2(totalPrice / count)} грн</span>
                      </div>
                      {sc > 0 && !isWide && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#aaa' }}>
                          <span>На одному аркуші</span>
                          <span style={{ fontWeight: 600, color: '#555' }}>{Math.round(count / sc) || 1} шт</span>
                        </div>
                      )}
                      {sc > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#aaa' }}>
                          <span>{isWide ? 'Площа' : 'Аркушів'}</span>
                          <span style={{ fontWeight: 600, color: '#555' }}>{isWide ? `${sc.toFixed ? sc.toFixed(3) : sc} м²` : `${sc} шт`}</span>
                        </div>
                      )}
                    </div>
                  )}
                  <div style={{ marginTop: 'auto', paddingTop: 12, fontSize: 9, color: '#ddd', lineHeight: 1.4 }}>* Точну вартість уточнюйте у менеджера</div>
                </>
            }
          </div>
        )}
      </div>

      {/* Simple price footer (services without sidebar) */}
      {!hasSidebar && (
        <div style={{ padding: '14px 20px 16px', background: '#fff', borderTop: `3px solid ${color}`, flexShrink: 0 }}>
          <div style={{ fontSize: 10, color: '#bbb', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Орієнтовна вартість</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: '#0e935b', lineHeight: 1 }}>
              {loading ? <span style={{ fontSize: 26, opacity: .4 }}>…</span> : Math.round(totalPrice)}
            </div>
            <div style={{ fontSize: 20, color: '#0e935b', fontWeight: 600 }}>грн</div>
          </div>
          {!loading && totalPrice > 0 && count > 1 && (
            <div style={{ fontSize: 11, color: '#aaa', marginTop: 3 }}>≈ {Math.round(totalPrice / count)} грн / шт</div>
          )}
          <div style={{ fontSize: 10, color: '#ccc', marginTop: 8 }}>* Точну вартість уточнюйте у менеджера</div>
        </div>
      )}

      {/* Service type tabs (bw, digital) */}
      {isFullUI && (
        <div style={{ borderTop: '1px solid #e5e3da', background: '#fff', padding: '6px 10px', overflowX: 'auto', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {SERVICE_TABS.map(tab => (
              <PillBtn key={tab} active={selTab === tab} color={color} sm onClick={() => setSelTab(tab)}>{tab}</PillBtn>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Main ─── */
export default function CalculatorPage() {
  const containerRef  = useRef(null);
  const imagesRef     = useRef({});
  const selectedRef   = useRef(null);
  const mouseDownRef  = useRef(null);
  const rightWallRef  = useRef(null);
  const panelOpenRef  = useRef(false);

  const [selected, setSelected] = useState(null);
  useEffect(() => { selectedRef.current = selected; }, [selected]);

  useEffect(() => {
    SERVICES.forEach(s => {
      const img = new window.Image();
      img.src = s.img;
      imagesRef.current[s.id] = img;
    });

    const container = containerRef.current;
    if (!container) return;

    let matter = null;
    let rafId  = null;
    let bodies = [];

    const init = () => {
      const W = container.clientWidth;
      const H = container.clientHeight;

      if (W < 50 || H < 50) {
        rafId = requestAnimationFrame(init);
        return;
      }

      import('matter-js').then(M => {
        const { Engine, World, Bodies, Runner, Events, Query, Mouse, MouseConstraint, Body, Render } = M;

        const engine = Engine.create({ gravity: { x: 0, y: 0.85 } });

        const cols = 4;
        bodies = SERVICES.map((s, i) => {
          const col  = i % cols;
          const row  = Math.floor(i / cols);
          const startX = W * 0.12 + col * (W * 0.2) + (Math.random() - 0.5) * 50;
          const startY = -80 - row * 220;
          return Bodies.circle(startX, startY, s.r, {
            restitution: 0.42, friction: 0.04, frictionAir: 0.016, label: s.id,
            render: { fillStyle: 'transparent', strokeStyle: 'transparent', lineWidth: 0 },
          });
        });

        const T = 80;
        const rightWall = Bodies.rectangle(W + T / 2, H / 2, T, H * 3, { isStatic: true, render: { visible: false } });
        rightWallRef.current = rightWall;
        const walls = [
          Bodies.rectangle(W / 2, H + T / 2,  W + 200, T, { isStatic: true, render: { visible: false } }),
          Bodies.rectangle(-T / 2, H / 2,      T, H * 3, { isStatic: true, render: { visible: false } }),
          rightWall,
        ];

        World.add(engine.world, [...bodies, ...walls]);

        const render = Render.create({
          element: container,
          engine,
          options: { width: W, height: H, wireframes: false, background: ARENA_BG },
        });

        const cv = render.canvas;
        cv.style.position = 'absolute';
        cv.style.top      = '0';
        cv.style.left     = '0';
        cv.style.display  = 'block';
        cv.style.cursor   = 'grab';

        const mouse = Mouse.create(cv);
        const mc    = MouseConstraint.create(engine, {
          mouse,
          constraint: { stiffness: 0.18, render: { visible: false } },
        });
        World.add(engine.world, mc);
        render.mouse = mouse;

        Events.on(render, 'afterRender', () => {
          const ctx = render.context;
          const sel = selectedRef.current;

          const isOpen = !!sel;
          if (isOpen !== panelOpenRef.current) {
            panelOpenRef.current = isOpen;
            const wallX = isOpen ? (W - PANEL_W - T / 2) : (W + T / 2);
            Body.setPosition(rightWallRef.current, { x: wallX, y: H / 2 });

            if (isOpen) {
              const boundary = W - PANEL_W;
              bodies.forEach((b, i) => {
                const r = SERVICES[i].r;
                if (b.position.x + r > boundary) {
                  const safeX = Math.min(b.position.x, boundary - r - 5);
                  Body.setPosition(b, { x: safeX, y: b.position.y });
                  Body.setVelocity(b, { x: -8 - Math.random() * 4, y: b.velocity.y });
                }
              });
            }
          }

          bodies.forEach((body, i) => {
            const s = SERVICES[i];
            const { x, y } = body.position;
            const r = s.r;
            const isSel = sel?.id === s.id;
            const img = imagesRef.current[s.id];
            if (!img?.complete || img.naturalWidth === 0) return;

            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(body.angle);

            ctx.shadowColor   = isSel ? s.border : 'rgba(0,0,0,0.18)';
            ctx.shadowBlur    = isSel ? 28 : 10;
            ctx.shadowOffsetY = isSel ? 0  : 4;

            const aspect = img.naturalWidth / img.naturalHeight;
            const sz = r * 2;
            const dw = aspect >= 1 ? sz : sz * aspect;
            const dh = aspect >= 1 ? sz / aspect : sz;
            ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);

            ctx.restore();
          });
        });

        cv.addEventListener('mousedown', e => {
          const rect = cv.getBoundingClientRect();
          mouseDownRef.current = {
            x: (e.clientX - rect.left) * (cv.width / rect.width),
            y: (e.clientY - rect.top)  * (cv.height / rect.height),
          };
        });
        cv.addEventListener('mouseup', e => {
          const dn = mouseDownRef.current;
          if (!dn) return;
          const rect = cv.getBoundingClientRect();
          const ux = (e.clientX - rect.left) * (cv.width / rect.width);
          const uy = (e.clientY - rect.top)  * (cv.height / rect.height);
          mouseDownRef.current = null;
          if (Math.hypot(ux - dn.x, uy - dn.y) > 10) return;

          const hit = Query.point(bodies, { x: ux, y: uy });
          if (hit.length > 0) {
            const idx = bodies.indexOf(hit[0]);
            const svc = SERVICES[idx];
            Body.applyForce(hit[0], hit[0].position, { x: 0, y: -0.055 });
            setSelected(prev => prev?.id === svc.id ? null : svc);
          } else {
            setSelected(null);
          }
        });

        const runner = Runner.create();
        Render.run(render);
        Runner.run(runner, engine);

        matter = { render, runner, engine, world: engine.world, M };
      });
    };

    rafId = requestAnimationFrame(init);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (matter) {
        const { M, render, runner, engine, world } = matter;
        M.Render.stop(render);
        M.Runner.stop(runner);
        M.World.clear(world);
        M.Engine.clear(engine);
        if (render.canvas?.parentNode === container)
          container.removeChild(render.canvas);
      }
    };
  }, []);

  const PANEL_W = 680;

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: 'calc(100vh - 68px)',
      minHeight: 600,
      overflow: 'hidden',
      background: ARENA_BG,
    }}>
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          top: 0, left: 0, bottom: 0,
          right: selected ? PANEL_W : 0,
          overflow: 'hidden',
          background: ARENA_BG,
        }}
      />

      <div style={{
        position: 'absolute', top: 22, left: 32, zIndex: 10,
        pointerEvents: 'none',
      }}>
        <div style={{ fontSize: 21, fontWeight: 800, color: '#333' }}>Калькулятор вартості</div>
        <div style={{ fontSize: 13, color: '#aaa', marginTop: 3 }}>Натисніть на послугу, щоб розрахувати вартість</div>
      </div>

      {selected && (
        <CalcPanel key={selected.id} service={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
