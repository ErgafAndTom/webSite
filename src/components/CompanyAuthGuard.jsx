'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCompany, isCompanyAuthenticated } from '@/lib/auth';

export default function CompanyAuthGuard({ children }) {
  const router = useRouter();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isCompanyAuthenticated()) {
      router.replace('/login');
      return;
    }
    getCompany()
      .then((c) => { setCompany(c); setLoading(false); })
      .catch(() => {
        localStorage.removeItem('company_token');
        router.replace('/login');
      });
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-[var(--pp-grey)]">Завантаження...</div>
      </div>
    );
  }

  return children(company);
}
