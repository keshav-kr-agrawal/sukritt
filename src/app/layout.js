// src/app/layout.js - Bilingual RTL & LTR Root Layout
import { cookies } from 'next/headers';
import './globals.css';

export const metadata = {
  title: 'Sukrit - Mental Wellbeing Support',
  description: 'Earlier, Safer Mental Wellbeing Support for Academic Institutions',
};

export default function RootLayout({ children }) {
  const cookieStore = cookies();
  const lang = cookieStore.get('lang')?.value === 'ar' ? 'ar' : 'en';
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={lang} dir={dir}>
      <body className="font-sans antialiased text-slate-900 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}