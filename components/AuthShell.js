import Head from 'next/head';
import Header from './Header';
import Footer from './Footer';

export default function AuthShell({ title, children }) {
  return (
    <>
      <Head><title>{title} — TriMenh</title><meta name="robots" content="noindex,nofollow" /></Head>
      <Header />
      <main className="max-w-md mx-auto px-5 py-12">
        <h1 className="font-display font-extrabold text-3xl text-parchment mb-6">{title}</h1>
        {children}
      </main>
      <Footer />
    </>
  );
}
export function Field({ id, label, ...rest }) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-parchment mb-1">{label}</label>
      <input id={id} className="w-full bg-white border border-ink-line rounded-md px-3 py-2.5 text-parchment focus:border-lich" {...rest} />
    </div>
  );
}
// Chỉ cho quay lại đường dẫn nội bộ của site
export const safeNext = (n) => (typeof n === 'string' && /^\/[^/\\]/.test(n) ? n : '/tai-khoan');
