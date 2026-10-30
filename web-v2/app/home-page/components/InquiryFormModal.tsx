'use client';

import { useState, type FormEvent } from 'react';
import type { CreateInquiryData } from '@/lib/types';
import { SERVICE_OPTIONS } from '@/lib/config';
import { addInquiry } from '@/lib/storage';

interface InquiryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: string;
}

const initialForm: CreateInquiryData = {
  name: '', email: '', phone: '', vehicleMake: '', vehicleModel: '', requestedService: '', additionalInfo: '',
};

export default function InquiryFormModal({ isOpen, onClose, initialService = '' }: InquiryFormModalProps) {
  const [formData, setFormData] = useState<CreateInquiryData>(() => ({ ...initialForm, requestedService: initialService }));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      // Local demo only: test with fictional names/email addresses.
      addInquiry(formData);
      setSuccess(true);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Unable to save the inquiry in this browser.');
    }
  }

  function update<K extends keyof CreateInquiryData>(key: K, value: CreateInquiryData[K]) {
    setFormData((current) => ({ ...current, [key]: value }));
  }

  const inputClass = 'w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#829eb7]';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6" role="presentation">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="quote-title" className="relative max-h-[90vh] overflow-y-auto bg-zinc-900 border border-zinc-700 rounded-lg max-w-md w-full shadow-2xl z-10">
        <button type="button" onClick={onClose} aria-label="Close request form" className="absolute top-3 right-4 text-gray-300 hover:text-white text-xl">×</button>
        {success ? (
          <div className="p-8 text-center space-y-4" role="status">
            <h2 id="quote-title" className="text-2xl font-semibold text-white">Request saved!</h2>
            <p className="text-gray-300">Your fictional inquiry was saved in this browser. Open the demo dashboard to see it.</p>
            <p className="text-sm text-amber-200">This is a local demonstration; no business receives an email.</p>
            <button type="button" onClick={onClose} className="px-8 py-3 bg-[#546778] text-white rounded">Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-8 space-y-4">
            <h2 id="quote-title" className="text-xl font-semibold text-white text-center">Request a Quote</h2>
            <p className="text-xs text-amber-200 text-center">Demo only — use fictional contact details. Stored in this browser.</p>
            <div>
              <label htmlFor="customer-name" className="block text-xs font-medium text-gray-300 uppercase mb-2">Your Name</label>
              <input required maxLength={100} id="customer-name" autoComplete="off" value={formData.name} onChange={(event) => update('name', event.target.value)} className={inputClass} placeholder="Alex Example" />
            </div>
            <div>
              <label htmlFor="customer-email" className="block text-xs font-medium text-gray-300 uppercase mb-2">Email Address</label>
              <input required type="email" maxLength={150} id="customer-email" autoComplete="off" value={formData.email} onChange={(event) => update('email', event.target.value)} className={inputClass} placeholder="alex@example.com" />
            </div>
            <div>
              <label htmlFor="customer-phone" className="block text-xs font-medium text-gray-300 uppercase mb-2">Phone Number</label>
              <input required type="tel" maxLength={35} id="customer-phone" autoComplete="off" value={formData.phone} onChange={(event) => update('phone', event.target.value)} className={inputClass} placeholder="555-010-99" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="vehicle-make" className="block text-xs font-medium text-gray-300 uppercase mb-2">Make</label>
                <select required id="vehicle-make" value={formData.vehicleMake} onChange={(event) => update('vehicleMake', event.target.value)} className={inputClass}>
                  <option value="">Select</option>
                  {['Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes-Benz', 'Audi', 'Lexus', 'Volvo', 'Other'].map((make) => <option key={make}>{make}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="vehicle-model" className="block text-xs font-medium text-gray-300 uppercase mb-2">Model</label>
                <input required id="vehicle-model" maxLength={100} value={formData.vehicleModel} onChange={(event) => update('vehicleModel', event.target.value)} className={inputClass} placeholder="e.g. Camry" />
              </div>
            </div>
            <fieldset>
              <legend className="block text-xs font-medium text-gray-300 uppercase mb-2">Requested Service</legend>
              <div className="grid grid-cols-3 gap-2">
                {SERVICE_OPTIONS.map((name) => (
                  <button key={name} type="button" aria-pressed={formData.requestedService === name} onClick={() => update('requestedService', name)} className={`px-2 py-2 rounded text-xs font-medium ${formData.requestedService === name ? 'bg-[#829eb7] text-black' : 'bg-zinc-800 text-gray-200 hover:bg-zinc-700'}`}>
                    {name.replace(' Detailing', '')}
                  </button>
                ))}
              </div>
              {!formData.requestedService && <p className="mt-2 text-xs text-gray-400">Select a service before submitting.</p>}
            </fieldset>
            <div>
              <label htmlFor="additional-info" className="block text-xs font-medium text-gray-300 uppercase mb-2">Additional information (optional)</label>
              <textarea id="additional-info" maxLength={1000} rows={3} value={formData.additionalInfo ?? ''} onChange={(event) => update('additionalInfo', event.target.value)} className={inputClass} placeholder="Anything else we should know?" />
            </div>
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <button type="submit" disabled={!formData.requestedService} className="w-full py-3 bg-[#546778] disabled:opacity-50 text-white font-medium rounded hover:opacity-90 transition-opacity">Save Demo Inquiry</button>
          </form>
        )}
      </section>
    </div>
  );
}
