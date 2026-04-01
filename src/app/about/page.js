export const metadata = {
  title: 'Про нас — PrintPeaks',
};

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl md:text-4xl font-bold text-[var(--pp-dark)] mb-8">Про нас</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div>
          <p className="text-[var(--pp-grey)] mb-4">
            <strong className="text-[var(--pp-dark)]">PrintPeaks</strong> — це сучасна друкарня повного циклу.
            Ми спеціалізуємося на широкоформатному друці, поліграфії та сувенірній продукції.
          </p>
          <p className="text-[var(--pp-grey)] mb-4">
            Наша команда має багаторічний досвід у поліграфічній галузі.
            Ми використовуємо сучасне обладнання та матеріали найвищої якості.
          </p>
          <p className="text-[var(--pp-grey)]">
            Працюємо як з малими замовленнями, так і з великими тиражами.
            Кожен клієнт отримує індивідуальний підхід.
          </p>
        </div>

        <div className="space-y-6">
          {[
            { label: 'Років досвіду', value: '5+' },
            { label: 'Виконаних замовлень', value: '1000+' },
            { label: 'Задоволених клієнтів', value: '500+' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white p-6 border border-gray-200">
              <div className="text-3xl font-bold text-[var(--pp-green)]">{stat.value}</div>
              <div className="text-sm text-[var(--pp-grey)] mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
