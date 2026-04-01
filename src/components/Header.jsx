'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Header() {
  const pathname = usePathname();
  const [isAuth, setIsAuth] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setIsAuth(!!localStorage.getItem('token'));
  }, [pathname]);

  const navLinks = [
    { href: '/', label: 'Головна' },
    { href: '/about', label: 'Про нас' },
    { href: '/calculator', label: 'Калькулятор' },
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="w-full px-6 lg:px-10">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-[var(--pp-green)]">Print</span>
            <span className="text-2xl font-bold text-[var(--pp-dark)]">Peaks</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-[var(--pp-green)] ${
                  pathname === link.href ? 'text-[var(--pp-green)]' : 'text-[var(--pp-grey)]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAuth ? (
              <Link
                href="/cabinet"
                className="bg-[var(--pp-green)] text-white px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Кабінет
              </Link>
            ) : (
              <Link
                href="/login"
                className="bg-[var(--pp-green)] text-white px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Увійти
              </Link>
            )}
          </nav>

          {/* Mobile burger */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <nav className="md:hidden pb-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2 text-sm font-medium ${
                  pathname === link.href ? 'text-[var(--pp-green)]' : 'text-[var(--pp-grey)]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={isAuth ? '/cabinet' : '/login'}
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium text-[var(--pp-green)]"
            >
              {isAuth ? 'Кабінет' : 'Увійти'}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
