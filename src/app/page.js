import Link from 'next/link';
import InkHero from '@/components/InkHero';

export default function HomePage() {
  return (
    <>
      <InkHero />

      {/* Services */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-[var(--pp-dark)] mb-12 text-center">
            Наші послуги
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Широкоформатний друк',
                desc: 'Банери, постери, наклейки, плівки. Друк на будь-яких матеріалах до 3.2м шириною.',
                icon: '🖨️',
              },
              {
                title: 'Поліграфія',
                desc: 'Візитки, флаєри, буклети, каталоги. Від дизайну до готового тиражу.',
                icon: '📄',
              },
              {
                title: 'Сувенірна продукція',
                desc: 'Чашки, футболки, ручки з вашим логотипом. Брендування будь-яких товарів.',
                icon: '🎁',
              },
            ].map((service) => (
              <div
                key={service.title}
                className="bg-white p-8 border border-gray-200 hover:border-[var(--pp-green)] transition-colors"
              >
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="text-lg font-semibold text-[var(--pp-dark)] mb-2">{service.title}</h3>
                <p className="text-sm text-[var(--pp-grey)]">{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[var(--pp-green)] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Готові зробити замовлення?
          </h2>
          <p className="text-green-100 mb-8 max-w-xl mx-auto">
            Зареєструйтесь в кабінеті клієнта та відстежуйте свої замовлення онлайн.
          </p>
          <Link
            href="/login"
            className="inline-block bg-white text-[var(--pp-green)] px-8 py-3 text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Увійти в кабінет
          </Link>
        </div>
      </section>
    </>
  );
}
