'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import CompanyAuthGuard from '@/components/CompanyAuthGuard';
import { companyLogout } from '@/lib/auth';
import companyApi from '@/lib/companyApi';

const sidebarLinks = [
  { href: '/company-cabinet',        label: 'Замовлення', icon: '📋' },
  { href: '/company-cabinet/files',  label: 'Файли',      icon: '📎' },
];

function fmt(num) {
  if (!num && num !== 0) return '—';
  return Number(num).toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function StatsBar() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyApi.get('/api/company-cabinet/stats')
      .then(res => setStats(res.data))
      .catch(() => setStats({ ordersCount: 0, totalCharged: 0, totalPaid: 0, balance: 0 }))
      .finally(() => setLoading(false));
  }, []);

  const balance = Number(stats?.balance) || 0;

  const StatCell = ({ value, label, valueClass = 'text-[var(--pp-dark)]', unit }) => (
    <div className="px-5 py-3 min-w-[130px]">
      {loading ? (
        <div className="h-6 w-24 bg-gray-200 animate-pulse rounded mb-1" />
      ) : (
        <div className={`text-lg font-semibold ${valueClass}`}>
          {value}{unit && <span className="text-sm font-normal ml-1">{unit}</span>}
        </div>
      )}
      <div className="text-xs text-[var(--pp-grey)] mt-0.5">{label}</div>
    </div>
  );

  return (
    <div className="flex divide-x divide-gray-200 border border-gray-200 bg-white">
      <StatCell value={stats?.ordersCount ?? 0} label="Замовлень" />
      <StatCell value={fmt(stats?.totalCharged)} label="Нараховано" unit="грн" />
      <StatCell value={fmt(stats?.totalPaid)} label="Оплачено" valueClass="text-[var(--pp-green)]" unit="грн" />
      <StatCell
        value={fmt(balance)}
        label="Баланс"
        valueClass={balance < 0 ? 'text-red-500' : 'text-[var(--pp-dark)]'}
        unit="грн"
      />
    </div>
  );
}

export default function CompanyCabinetLayout({ children }) {
  const pathname = usePathname();

  return (
    <CompanyAuthGuard>
      {(company) => (
        <div className="w-full px-6 lg:px-10 py-8">
          <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-[var(--pp-dark)]">Кабінет компанії</h1>
              <p className="text-sm text-[var(--pp-grey)]">{company?.companyName}</p>
              {company?.edrpou && <p className="text-xs text-[var(--pp-grey)]">ЄДРПОУ: {company.edrpou}</p>}
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <StatsBar />
              <button
                onClick={companyLogout}
                className="border border-gray-300 text-[var(--pp-grey)] px-4 py-2 text-sm hover:border-red-400 hover:text-red-500 transition-colors self-start"
              >
                Вийти
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
            <nav className="flex md:flex-col gap-2">
              {sidebarLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? 'bg-[var(--pp-green)] text-white'
                      : 'bg-white text-[var(--pp-grey)] border border-gray-200 hover:border-[var(--pp-green)]'
                  }`}
                >
                  <span>{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="bg-white border border-gray-200 p-6">
              {children}
            </div>
          </div>
        </div>
      )}
    </CompanyAuthGuard>
  );
}
