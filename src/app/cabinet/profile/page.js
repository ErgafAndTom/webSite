'use client';

import { useEffect, useState, useRef } from 'react';
import { getUser } from '@/lib/auth';
import api from '@/lib/api';

const PROFILE_FIELDS = [
  { key: 'firstName',   label: "Ім'я" },
  { key: 'familyName',  label: 'По-батькові' },
  { key: 'lastName',    label: 'Прізвище' },
  { key: 'phoneNumber', label: 'Телефон' },
  { key: 'email',       label: 'E-mail' },
  { key: 'address',     label: 'Адреса' },
];
const CONTACT_FIELDS = [
  { key: 'telegram',    label: 'Telegram' },
  { key: 'viber',       label: 'Viber' },
  { key: 'whatsapp',    label: 'WhatsApp' },
  { key: 'signal',      label: 'Signal' },
];

function Field({ label, value, onChange, readOnly = false, placeholder = '' }) {
  return (
    <div className="flex items-center border-b border-gray-100 py-2.5 gap-4">
      <span className="text-sm text-[var(--pp-grey)] w-36 shrink-0">{label}</span>
      {readOnly ? (
        <span className="text-sm font-medium text-[var(--pp-grey)]">{value || '—'}</span>
      ) : (
        <input
          type="text"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 text-sm text-[var(--pp-dark)] bg-transparent border-b border-transparent focus:border-[var(--pp-green)] outline-none py-0.5 transition-colors"
        />
      )}
    </div>
  );
}

export default function ProfilePage() {
  const [user, setUser]               = useState(null);
  const [loading, setLoading]         = useState(true);
  const [form, setForm]               = useState({});
  const [saving, setSaving]           = useState(false);
  const [saveMsg, setSaveMsg]         = useState('');

  // Пароль
  const [pwdCurrent, setPwdCurrent]   = useState('');
  const [pwdNew, setPwdNew]           = useState('');
  const [pwdConfirm, setPwdConfirm]   = useState('');
  const [pwdSaving, setPwdSaving]     = useState(false);
  const [pwdMsg, setPwdMsg]           = useState('');

  // Компанія
  const [companySearch, setCompanySearch] = useState('');
  const [companyResults, setCompanyResults] = useState([]);
  const [companySearching, setCompanySearching] = useState(false);
  const [showCompanyDrop, setShowCompanyDrop] = useState(false);
  const companyRef = useRef(null);

  useEffect(() => {
    getUser()
      .then(u => {
        setUser(u);
        setForm({
          firstName:   u?.firstName   || '',
          familyName:  u?.familyName  || '',
          lastName:    u?.lastName    || '',
          phoneNumber: u?.phoneNumber || '',
          email:       u?.email       || '',
          address:     u?.address     || '',
          telegram:    u?.telegram    || '',
          viber:       u?.viber       || '',
          whatsapp:    u?.whatsapp    || '',
          signal:      u?.signal      || '',
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Закрити dropdown компанії при кліку поза
  useEffect(() => {
    const handler = (e) => { if (companyRef.current && !companyRef.current.contains(e.target)) setShowCompanyDrop(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const setField = (key) => (val) => setForm(p => ({ ...p, [key]: val }));

  const handleSave = async () => {
    setSaving(true); setSaveMsg('');
    try {
      await api.patch('/auth/update-profile', form);
      setSaveMsg('Збережено ✓');
      setTimeout(() => setSaveMsg(''), 3000);
    } catch {
      setSaveMsg('Помилка збереження');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    setPwdMsg('');
    if (!pwdCurrent || !pwdNew) return setPwdMsg('Заповніть всі поля');
    if (pwdNew !== pwdConfirm) return setPwdMsg('Новий пароль не збігається');
    if (pwdNew.length < 4) return setPwdMsg('Пароль мінімум 4 символи');
    setPwdSaving(true);
    try {
      await api.patch('/auth/change-password', { currentPassword: pwdCurrent, newPassword: pwdNew });
      setPwdMsg('Пароль змінено ✓');
      setPwdCurrent(''); setPwdNew(''); setPwdConfirm('');
      setTimeout(() => setPwdMsg(''), 4000);
    } catch (e) {
      setPwdMsg(e.response?.data?.error || 'Помилка зміни пароля');
    } finally {
      setPwdSaving(false);
    }
  };

  const searchCompanies = async (q) => {
    setCompanySearch(q);
    if (!q.trim()) { setCompanyResults([]); return; }
    setCompanySearching(true);
    try {
      const res = await api.get(`/auth/companies-search?q=${encodeURIComponent(q)}`);
      setCompanyResults(res.data || []);
      setShowCompanyDrop(true);
    } catch { setCompanyResults([]); }
    finally { setCompanySearching(false); }
  };

  const attachCompany = async (company) => {
    try {
      await api.post('/auth/attach-company', { companyId: company.id });
      setUser(p => ({ ...p, companyId: company.id, Company: company }));
      setShowCompanyDrop(false);
      setCompanySearch('');
    } catch { alert('Помилка прив\'язки компанії'); }
  };

  const detachCompany = async () => {
    if (!confirm('Відкріпити компанію?')) return;
    try {
      await api.post('/auth/attach-company', { companyId: null });
      setUser(p => ({ ...p, companyId: null, Company: null }));
    } catch { alert('Помилка'); }
  };

  if (loading) return <div className="text-[var(--pp-grey)] py-4">Завантаження...</div>;
  if (!user)   return <div className="text-red-500 py-4">Не вдалось завантажити профіль</div>;

  const fullName = [user.lastName, user.firstName, user.familyName].filter(Boolean).join(' ');

  const inputClass = "w-full text-sm border-b border-gray-200 focus:border-[var(--pp-green)] outline-none py-1.5 bg-transparent transition-colors text-[var(--pp-dark)]";
  const sectionTitle = "text-xs font-semibold text-[var(--pp-grey)] uppercase tracking-wider mb-3";

  return (
    <div className="space-y-6">
      {/* Аватар */}
      <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
        {user.photoLink ? (
          <img src={user.photoLink} alt="Фото" className="w-14 h-14 rounded-full object-cover" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-[var(--pp-green)] flex items-center justify-center text-white text-xl font-bold shrink-0">
            {(user.firstName?.[0] || user.username?.[0] || '?').toUpperCase()}
          </div>
        )}
        <div>
          <div className="text-lg font-semibold text-[var(--pp-dark)]">{fullName || user.username}</div>
          <div className="text-sm text-[var(--pp-grey)]">@{user.username}</div>
          {user.Company && (
            <div className="text-xs text-[var(--pp-green)] mt-0.5">{user.Company.companyName}</div>
          )}
        </div>
      </div>

      {/* Основна інформація + Контакти */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Ліво */}
        <div>
          <div className={sectionTitle}>Основна інформація</div>
          {PROFILE_FIELDS.map(f => (
            <Field key={f.key} label={f.label} value={form[f.key]} onChange={setField(f.key)} />
          ))}
        </div>
        {/* Право */}
        <div>
          <div className={sectionTitle}>Контакти та знижка</div>
          {CONTACT_FIELDS.map(f => (
            <Field key={f.key} label={f.label} value={form[f.key]} onChange={setField(f.key)} />
          ))}
          <div className="flex items-center border-b border-gray-100 py-2.5 gap-4">
            <span className="text-sm text-[var(--pp-grey)] w-36 shrink-0">Знижка (%)</span>
            <span className={`text-sm font-semibold ${user.discount > 0 ? 'text-[var(--pp-green)]' : 'text-[var(--pp-grey)]'}`}>
              {user.discount || 0}
            </span>
          </div>
          <Field label="Логін" value={user.username} readOnly />
        </div>
      </div>

      {/* Кнопка зберегти */}
      <div className="flex items-center gap-4 pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 text-sm bg-[var(--pp-green)] text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {saving ? 'Збереження...' : 'Зберегти зміни'}
        </button>
        {saveMsg && (
          <span className={`text-sm ${saveMsg.includes('✓') ? 'text-[var(--pp-green)]' : 'text-red-500'}`}>
            {saveMsg}
          </span>
        )}
      </div>

      <div className="border-t border-gray-100" />

      {/* Компанія */}
      <div>
        <div className={sectionTitle}>Компанія</div>
        {user.Company ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[var(--pp-dark)]">{user.Company.companyName}</span>
            <button
              onClick={detachCompany}
              className="text-xs px-3 py-1 border border-gray-200 text-[var(--pp-grey)] hover:border-red-400 hover:text-red-500 transition-colors"
            >
              Відкріпити
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 flex-wrap">
            <div ref={companyRef} className="relative">
              <input
                type="text"
                value={companySearch}
                onChange={e => searchCompanies(e.target.value)}
                onFocus={() => companyResults.length > 0 && setShowCompanyDrop(true)}
                placeholder="Пошук компанії..."
                className="text-sm border border-gray-200 px-3 py-1.5 w-64 focus:border-[var(--pp-green)] outline-none"
              />
              {companySearching && (
                <span className="absolute right-2 top-2 text-xs text-[var(--pp-grey)]">...</span>
              )}
              {showCompanyDrop && companyResults.length > 0 && (
                <div className="absolute top-full left-0 w-full bg-white border border-gray-200 shadow-sm z-10 max-h-48 overflow-y-auto">
                  {companyResults.map(c => (
                    <button
                      key={c.id}
                      onClick={() => attachCompany(c)}
                      className="w-full text-left text-sm px-3 py-2 hover:bg-gray-50 transition-colors"
                    >
                      {c.companyName}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-xs text-[var(--pp-grey)]">або</span>
            <button
              onClick={() => alert('Функціонал створення компанії — незабаром')}
              className="text-xs px-4 py-1.5 border border-gray-200 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] transition-colors uppercase tracking-wide font-semibold"
            >
              + Додати компанію
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100" />

      {/* Зміна пароля */}
      <div>
        <div className={sectionTitle}>Зміна пароля</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-xl">
          <div>
            <label className="text-xs text-[var(--pp-grey)] mb-1 block">Поточний пароль</label>
            <input
              type="password"
              value={pwdCurrent}
              onChange={e => setPwdCurrent(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--pp-grey)] mb-1 block">Новий пароль</label>
            <input
              type="password"
              value={pwdNew}
              onChange={e => setPwdNew(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--pp-grey)] mb-1 block">Повторити пароль</label>
            <input
              type="password"
              value={pwdConfirm}
              onChange={e => setPwdConfirm(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3">
          <button
            onClick={handlePasswordChange}
            disabled={pwdSaving}
            className="px-6 py-2 text-sm border border-gray-300 text-[var(--pp-grey)] hover:border-[var(--pp-green)] hover:text-[var(--pp-green)] disabled:opacity-50 transition-colors"
          >
            {pwdSaving ? 'Збереження...' : 'Змінити пароль'}
          </button>
          {pwdMsg && (
            <span className={`text-sm ${pwdMsg.includes('✓') ? 'text-[var(--pp-green)]' : 'text-red-500'}`}>
              {pwdMsg}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
