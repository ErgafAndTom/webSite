export default function Footer() {
  return (
    <footer className="bg-[var(--pp-dark)] text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-3">
              <span className="text-[var(--pp-green)]">Print</span>Peaks
            </h3>
            <p className="text-sm">
              Друкарня повного циклу. Широкоформатний друк, поліграфія, сувенірна продукція.
            </p>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Контакти</h4>
            <ul className="space-y-2 text-sm">
              <li>+380 XX XXX XX XX</li>
              <li>info@printpeaks.com.ua</li>
              <li>м. Київ</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Навігація</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-white transition-colors">Головна</a></li>
              <li><a href="/about" className="hover:text-white transition-colors">Про нас</a></li>
              <li><a href="/calculator" className="hover:text-white transition-colors">Калькулятор</a></li>
              <li><a href="/login" className="hover:text-white transition-colors">Кабінет клієнта</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-xs">
          &copy; {new Date().getFullYear()} PrintPeaks. Всі права захищені.
        </div>
      </div>
    </footer>
  );
}
