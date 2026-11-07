import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClientFlow | Pohjolan Autopesu – esittely',
  description: 'Suomenkielinen ClientFlow-esittely: tarjouspyynnöt ja niiden hallinta.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fi">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
