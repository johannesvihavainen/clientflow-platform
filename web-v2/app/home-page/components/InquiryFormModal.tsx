'use client';

import { useState, type FormEvent } from 'react';
import type { CreateInquiryData } from '@/lib/types';
import TurnstileWidget from '@/components/TurnstileWidget';

interface InquiryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: string;
  serviceOptions: string[];
}

const initialForm: CreateInquiryData = {
  name: '', email: '', phone: '', vehicleMake: '', vehicleModel: '', requestedService: '', additionalInfo: '',
};

export default function InquiryFormModal({ isOpen, onClose, initialService = '', serviceOptions }: InquiryFormModalProps) {
  const [formData, setFormData] = useState<CreateInquiryData>(() => ({ ...initialForm, requestedService: initialService }));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [website, setWebsite] = useState(''); // Roskapostirobottien ansakenttä

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, website, turnstileToken }),
      });
      if (!response.ok) {
        const body: { error?: string } = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Tarjouspyynnön tallentaminen epäonnistui.');
      }
      setSuccess(true);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Yhteysvirhe. Yritä uudelleen.');
    } finally {
      setSaving(false);
    }
  }

  function update<K extends keyof CreateInquiryData>(key: K, value: CreateInquiryData[K]) {
    setFormData((current) => ({ ...current, [key]: value }));
  }

  const inputClass = 'w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-400 focus:outline-none focus:border-[#829eb7]';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6" role="presentation">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="quote-title" className="relative max-h-[90vh] overflow-y-auto bg-zinc-900 border border-zinc-700 rounded-lg max-w-md w-full shadow-2xl z-10">
        <button type="button" onClick={onClose} aria-label="Sulje tarjouspyyntölomake" className="absolute top-3 right-4 text-gray-300 hover:text-white text-xl">×</button>
        {success ? (
          <div className="p-8 text-center space-y-4" role="status">
            <h2 id="quote-title" className="text-2xl font-semibold text-white">Tarjouspyyntö tallennettu!</h2>
            <p className="text-gray-300">Kuvitteellinen pyyntö tallennettiin Supabase-tietokantaan. Kirjaudu hallintapaneeliin nähdäksesi sen.</p>
            <p className="text-sm text-amber-200">Tämä on vain kuvitteellisia tietoja varten tarkoitettu esittely.</p>
            <button type="button" onClick={onClose} className="px-8 py-3 bg-[#546778] text-white rounded">Sulje</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-8 space-y-4">
            <h2 id="quote-title" className="text-xl font-semibold text-white text-center">Pyydä tarjous</h2>
            <p className="text-xs text-amber-200 text-center">Vain esittelykäyttöön – älä syötä oikeita henkilötietoja. Käytä sähköpostia @example.com.</p>
            <div className="hidden" aria-hidden="true"><label htmlFor="company-website">Yrityksen verkkosivu</label><input id="company-website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></div>
            <div>
              <label htmlFor="customer-name" className="block text-xs font-medium text-gray-300 uppercase mb-2">Nimi</label>
              <input required maxLength={100} id="customer-name" autoComplete="off" value={formData.name} onChange={(event) => update('name', event.target.value)} className={inputClass} placeholder="Maija Mallikas" />
            </div>
            <div>
              <label htmlFor="customer-email" className="block text-xs font-medium text-gray-300 uppercase mb-2">Sähköpostiosoite</label>
              <input required type="email" maxLength={150} id="customer-email" autoComplete="off" value={formData.email} onChange={(event) => update('email', event.target.value)} className={inputClass} placeholder="maija@example.com" />
            </div>
            <div>
              <label htmlFor="customer-phone" className="block text-xs font-medium text-gray-300 uppercase mb-2">Puhelinnumero</label>
              <input required type="tel" maxLength={35} id="customer-phone" autoComplete="off" value={formData.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} placeholder="040 000 0000" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vehicle-make" className="block text-xs font-medium text-gray-300 uppercase mb-2">Automerkki</label>
                <select required id="vehicle-make" value={formData.vehicleMake} onChange={(event) => update('vehicleMake', event.target.value)} className={inputClass}>
                  <option value="">Valitse</option>
                  {['Toyota', 'Volkswagen', 'Volvo', 'BMW', 'Mercedes-Benz', 'Audi', 'Skoda', 'Ford', 'Muu'].map((make) => <option key={make}>{make}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="vehicle-model" className="block text-xs font-medium text-gray-300 uppercase mb-2">Malli</label>
                <input required id="vehicle-model" maxLength={100} value={formData.vehicleModel} onChange={(event) => update('vehicleModel', event.target.value)} className={inputClass} placeholder="esim. Corolla" />
              </div>
            </div>
            <fieldset>
              <legend className="block text-xs font-medium text-gray-300 uppercase mb-2">Haluttu palvelu</legend>
              <div className="grid grid-cols-3 gap-2">
                {serviceOptions.map((name) => (
                  <button key={name} type="button" aria-pressed={formData.requestedService === name} onClick={() => update('requestedService', name)} className={`px-2 py-2 rounded text-xs font-medium ${formData.requestedService === name ? 'bg-[#829eb7] text-black' : 'bg-zinc-800 text-gray-200 hover:bg-zinc-700'}`}>{name}</button>
                ))}
              </div>
              {!formData.requestedService && <p className="mt-2 text-xs text-gray-400">Valitse palvelu ennen lähettämistä.</p>}
            </fieldset>
            <div>
              <label htmlFor="additional-info" className="block text-xs font-medium text-gray-300 uppercase mb-2">Lisätiedot (vapaaehtoinen)</label>
              <textarea id="additional-info" maxLength={1000} rows={3} value={formData.additionalInfo ?? ''} onChange={(event) => update('additionalInfo', event.target.value)} className={inputClass} placeholder="Kerro toiveistasi..." />
            </div>
            {siteKey && <TurnstileWidget siteKey={siteKey} onToken={setTurnstileToken} />}
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <button type="submit" disabled={saving || !formData.requestedService || (!!siteKey && !turnstileToken)} className="w-full py-3 bg-[#546778] disabled:opacity-50 text-white font-medium rounded hover:opacity-90 transition-opacity">{saving ? 'Tallennetaan...' : 'Lähetä esimerkkipyyntö'}</button>
          </form>
        )}
      </section>
    </div>
  );
}
