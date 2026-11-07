import Link from 'next/link';
import { Suspense } from 'react';
import { login } from './actions';

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950 text-white p-8">Ladataan kirjautumista...</main>}>
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginForm({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  const message = error === 'unauthorized'
    ? 'Tällä käyttäjällä ei ole käyttöoikeutta hallintapaneeliin.'
    : error === 'invalid'
      ? 'Kirjautuminen epäonnistui. Tarkista sähköposti ja salasana.'
      : null;

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-zinc-900/70 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-7">
          <span aria-hidden="true" className="flex w-10 h-10 items-center justify-center rounded bg-[#546778] text-lg font-bold">N</span>
          <span className="font-semibold tracking-widest">ClientFlow</span>
        </div>
        <p className="text-xs uppercase tracking-[.18em] text-blue-200">Yrityksen hallinta</p>
        <h1 className="text-3xl font-semibold mt-2">Kirjaudu sisään</h1>
        <p className="mt-2 mb-8 text-sm text-zinc-400">Kirjaudu Supabaseen luomallasi esittelykäyttäjätunnuksella.</p>

        {message && (
          <p role="alert" className="rounded border border-red-400/30 bg-red-900/20 px-4 py-3 mb-5 text-sm text-red-200">{message}</p>
        )}
        <form action={login} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm mb-2 text-zinc-300">Sähköposti</label>
            <input id="email" name="email" type="email" autoComplete="username" required maxLength={254} className="w-full rounded bg-zinc-950 border border-zinc-700 px-4 py-3 focus:outline-none focus:border-blue-300" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm mb-2 text-zinc-300">Salasana</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="w-full rounded bg-zinc-950 border border-zinc-700 px-4 py-3 focus:outline-none focus:border-blue-300" />
          </div>
          <button type="submit" className="w-full rounded bg-[#546778] px-4 py-3 font-semibold hover:bg-[#657d91] transition-colors">Kirjaudu sisään</button>
        </form>
        <Link href="/" className="mt-7 inline-block text-sm text-zinc-400 hover:text-white">← Takaisin etusivulle</Link>
      </div>
    </main>
  );
}
