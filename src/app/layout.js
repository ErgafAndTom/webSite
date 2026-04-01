import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'PrintPeaks — Друк та поліграфія',
  description: 'Друкарня PrintPeaks — широкоформатний друк, поліграфія, сувенірна продукція',
};

export default function RootLayout({ children }) {
  return (
    <html lang="uk">
      <body className="min-h-screen flex flex-col bg-[var(--pp-bg)]">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
