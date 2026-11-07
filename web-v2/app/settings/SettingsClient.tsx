'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { BusinessSettings } from '@/lib/business-types';

export default function SettingsClient({ initial }: { initial: BusinessSettings }) {
  const [form, setForm] = useState<BusinessSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  function update(key: keyof Omit<BusinessSettings,'services'|'id'>, value: string) {
    setForm(prev => ({ ...prev, [key]: value }));
  }
  function editService(index: number, key: 'name' | 'description' | 'price', value: string) {
    setForm(prev => ({ ...prev, services: prev.services.map((service, i) => i === index ? { ...service, [key]: key === 'price' ? Number(value) : value } : service) }));
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setSuccess('');
    try {
      const response = await fetch('/api/business-settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const result: { error?: string; business?: BusinessSettings } = await response.json();
      if (!response.ok || !result.business) throw new Error(result.error || 'Tallennus epäonnistui.');
      setForm(result.business); setSuccess('Yrityksen tiedot tallennettu. Etusivu päivittyy uudelleenladattaessa.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Yhteysvirhe.'); }
    finally { setSaving(false); }
  }
  const fields = [
    ['name','Yrityksen nimi'], ['tagline','Iskulause'], ['phone','Puhelinnumero'], ['email','Asiakaspalvelun sähköposti'],
    ['street','Katuosoite'], ['postalCode','Postinumero'], ['city','Kaupunki'], ['notificationEmail','Ilmoitusten vastaanottajan sähköposti'],
  ] as const;
  return <main className="min-h-screen bg-zinc-950 text-white px-5 py-10">
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="flex items-center justify-between gap-4"><div><p className="text-sm text-blue-200">ClientFlow · Esittely</p><h1 className="text-3xl font-semibold">Yrityksen asetukset</h1></div><Link href="/dashboard" className="rounded border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800">Takaisin hallintaan</Link></header>
      <p className="text-zinc-300">Tässä versiossa asetukset koskevat yhtä kuvitteellista yritystä. Usean yrityksen tuki lisätään myöhemmin.</p>
      <form onSubmit={save} className="space-y-8">
        <section className="grid gap-5 sm:grid-cols-2 rounded-xl border border-white/10 p-6 bg-zinc-900">
          {fields.map(([key,label]) => <label key={key} className="block space-y-2 text-sm text-zinc-200"><span>{label}</span><input required={key !== 'notificationEmail' && key !== 'phone' && key !== 'street'} type={key === 'email' || key === 'notificationEmail' ? 'email' : 'text'} maxLength={250} value={form[key]} onChange={e => update(key, e.target.value)} className="w-full rounded bg-zinc-800 border border-zinc-700 px-3 py-2 text-white" /></label>)}
          <label className="space-y-2 text-sm text-zinc-200"><span>Tehosteväri</span><div className="flex gap-3 items-center"><input type="color" value={form.brandColor} onChange={e => update('brandColor',e.target.value)} className="h-10 w-14" /><code>{form.brandColor}</code></div></label>
        </section>
        <section className="rounded-xl border border-white/10 p-6 bg-zinc-900 space-y-5">
          <div><h2 className="text-xl font-semibold">Palvelut</h2><p className="text-sm text-zinc-400">Muokkaa esimerkkihinnastoa. Hinnat ovat euroissa.</p></div>
          {form.services.map((service, index) => <div key={service.id} className="space-y-3 rounded border border-zinc-700 p-4">
            <div className="flex justify-between items-center"><strong>Palvelu {index+1}</strong><button type="button" disabled={form.services.length <= 1} onClick={()=>setForm(prev=>({...prev,services:prev.services.filter((_,i)=>i!==index)}))} className="text-sm text-rose-300 disabled:opacity-30">Poista</button></div>
            <label className="block text-sm space-y-1"><span>Nimi</span><input required maxLength={90} value={service.name} onChange={e=>editService(index,'name',e.target.value)} className="w-full rounded bg-zinc-800 border border-zinc-700 p-2" /></label>
            <label className="block text-sm space-y-1"><span>Kuvaus</span><textarea maxLength={450} value={service.description} onChange={e=>editService(index,'description',e.target.value)} className="w-full rounded bg-zinc-800 border border-zinc-700 p-2" /></label>
            <label className="block text-sm space-y-1"><span>Alkaen (€)</span><input required type="number" min="0" max="100000" step="0.01" value={service.price} onChange={e=>editService(index,'price',e.target.value)} className="w-full rounded bg-zinc-800 border border-zinc-700 p-2" /></label>
          </div>)}
          <button type="button" disabled={form.services.length >= 12} onClick={()=>setForm(prev=>({...prev,services:[...prev.services,{id:`new-${prev.services.length}`,name:'Uusi palvelu',description:'Palvelun kuvaus',price:0}]}))} className="rounded border border-zinc-700 px-4 py-2 disabled:opacity-30">Lisää palvelu</button>
        </section>
        {error && <p role="alert" className="text-rose-300">{error}</p>}
        {success && <p role="status" className="text-emerald-300">{success}</p>}
        <button disabled={saving} type="submit" className="rounded bg-[#546778] px-6 py-3 font-medium disabled:opacity-50">{saving ? 'Tallennetaan...' : 'Tallenna muutokset'}</button>
      </form>
    </div>
  </main>;
}
