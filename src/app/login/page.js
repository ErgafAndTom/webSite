'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login, companyLogin } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Спочатку пробуємо як клієнт
      await login(username, password);
      router.push('/cabinet');
    } catch (userErr) {
      // Якщо не вийшло — пробуємо як компанія
      try {
        await companyLogin(username, password);
        router.push('/company-cabinet');
      } catch {
        setError(userErr.response?.data?.error || 'Невірний логін або пароль');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-[var(--pp-dark)] mb-2 text-center">Вхід в кабінет</h1>
        <p className="text-sm text-[var(--pp-grey)] mb-8 text-center">
          Увійдіть, щоб відстежувати свої замовлення
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-[var(--pp-grey)] mb-1">Логін</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-[var(--pp-green)]"
              placeholder="Ваш логін"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--pp-grey)] mb-1">Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-[var(--pp-green)]"
              placeholder="Ваш пароль"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--pp-green)] text-white p-3 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? 'Вхід...' : 'Увійти'}
          </button>
        </form>
      </div>
    </div>
  );
}
