import { SERVICE_OPTIONS } from '@/lib/config';
import type { CreateInquiryData } from '@/lib/types';

const DEMO_EMAIL = /^[^\s@]+@example\.(com|org|net)$/i;
const PHONE = /^[+\d ()-]{5,35}$/;

export function validateDemoInquiry(input: unknown, allowedServices: string[] = SERVICE_OPTIONS): { data?: CreateInquiryData; error?: string } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Virheellinen tarjouspyyntö.' };
  }
  const value = input as Record<string, unknown>;
  const text = (key: string): string | null => typeof value[key] === 'string' ? (value[key] as string).trim() : null;
  const name = text('name');
  const email = text('email');
  const phone = text('phone');
  const vehicleMake = text('vehicleMake');
  const vehicleModel = text('vehicleModel');
  const requestedService = text('requestedService');
  const additionalInfo = text('additionalInfo') ?? '';

  if (!name || name.length > 100 || !email || email.length > 150 || !phone || !PHONE.test(phone) ||
      !vehicleMake || vehicleMake.length > 100 || !vehicleModel || vehicleModel.length > 100 ||
      !requestedService || !allowedServices.includes(requestedService) || additionalInfo.length > 1000) {
    return { error: 'Tarkista lomakkeen pakolliset kentät.' };
  }
  // Only reserved example domains: intentionally reject real personal email addresses in the demo.
  if (!DEMO_EMAIL.test(email)) {
    return { error: 'Käytä testissä kuvitteellista sähköpostia, esimerkiksi maija@example.com.' };
  }
  return { data: { name, email, phone, vehicleMake, vehicleModel, requestedService, additionalInfo } };
}
