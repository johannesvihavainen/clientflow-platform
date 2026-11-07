import 'server-only';
import type { CreateInquiryData } from './types';

/** Email failure must not undo a successfully stored inquiry. */
export async function notifyBusiness(inquiry: CreateInquiryData, destination: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from || !destination) return false;
  const text = [
    'Uusi tarjouspyyntö ClientFlowssa', '',
    `Asiakas: ${inquiry.name}`,
    `Sähköposti: ${inquiry.email}`,
    `Puhelin: ${inquiry.phone}`,
    `Ajoneuvo: ${inquiry.vehicleMake} ${inquiry.vehicleModel}`,
    `Palvelu: ${inquiry.requestedService}`,
    `Lisätiedot: ${inquiry.additionalInfo || 'Ei lisätietoja.'}`,
    '', 'Kirjaudu ClientFlow-hallintapaneeliin käsittelemään pyyntö.',
  ].join('\n');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [destination], subject: 'ClientFlow: uusi tarjouspyyntö', text }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    if (!response.ok) console.error('Business email delivery failed:', response.status);
    return response.ok;
  } catch {
    console.error('Business email delivery encountered a network error');
    return false;
  }
}
