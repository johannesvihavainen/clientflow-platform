import type { BusinessSettings, ServiceConfig } from './business-types';
import { BUSINESS_INFO, SERVICES } from './config';

export const DEMO_BUSINESS_ID = 'demo';
export const DEFAULT_BUSINESS: BusinessSettings = {
  id: DEMO_BUSINESS_ID,
  name: BUSINESS_INFO.name,
  tagline: BUSINESS_INFO.tagline,
  phone: BUSINESS_INFO.phone,
  email: BUSINESS_INFO.email,
  street: BUSINESS_INFO.address.street,
  postalCode: BUSINESS_INFO.address.zipCode,
  city: BUSINESS_INFO.address.city,
  brandColor: '#546778',
  notificationEmail: '',
  services: SERVICES.map(s => ({ ...s })),
};

export function normalizeBusiness(raw: unknown): BusinessSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_BUSINESS;
  const value = raw as Record<string, unknown>;
  const services: ServiceConfig[] = Array.isArray(value.services)
    ? value.services.filter((item): item is ServiceConfig =>
        !!item && typeof item === 'object' && typeof item.id === 'string' &&
        typeof item.name === 'string' && typeof item.description === 'string' &&
        typeof item.price === 'number' && Number.isFinite(item.price))
    : DEFAULT_BUSINESS.services;
  const read = (key: string, fallback: string) => typeof value[key] === 'string' ? value[key] as string : fallback;
  return {
    id: DEMO_BUSINESS_ID,
    name: read('name', DEFAULT_BUSINESS.name),
    tagline: read('tagline', DEFAULT_BUSINESS.tagline),
    phone: read('phone', DEFAULT_BUSINESS.phone),
    email: read('email', DEFAULT_BUSINESS.email),
    street: read('street', DEFAULT_BUSINESS.street),
    postalCode: read('postal_code', DEFAULT_BUSINESS.postalCode),
    city: read('city', DEFAULT_BUSINESS.city),
    brandColor: read('brand_color', DEFAULT_BUSINESS.brandColor),
    notificationEmail: read('notification_email', ''),
    services: services.length ? services : DEFAULT_BUSINESS.services,
  };
}

export function validateSettings(value: unknown): { data?: BusinessSettings; error?: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { error: 'Virheellinen sisältö.' };
  const data = value as Record<string, unknown>;
  const fields = ['name','tagline','phone','email','street','postalCode','city','brandColor','notificationEmail'] as const;
  for (const field of fields) {
    if (typeof data[field] !== 'string' || (data[field] as string).length > 250) return { error: `Virheellinen kenttä: ${field}.` };
  }
  if (!data.name || !data.tagline || !data.city || !data.email) return { error: 'Täytä yrityksen perustiedot.' };
  if (!/^#[0-9a-f]{6}$/i.test(data.brandColor as string)) return { error: 'Virheellinen väri.' };
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(data.email as string)) return { error: 'Virheellinen sähköposti.' };
  if (data.notificationEmail && !emailPattern.test(data.notificationEmail as string)) return { error: 'Virheellinen ilmoitusosoite.' };
  if (!Array.isArray(data.services) || data.services.length < 1 || data.services.length > 12) return { error: 'Palveluita tulee olla 1–12.' };
  const services: ServiceConfig[] = [];
  for (const [index, value] of data.services.entries()) {
    if (!value || typeof value !== 'object') return { error: 'Virheellinen palvelu.' };
    const item = value as Record<string, unknown>;
    if (typeof item.name !== 'string' || item.name.trim().length < 2 || item.name.length > 90 ||
      typeof item.description !== 'string' || item.description.length > 450 ||
      typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0 || item.price > 100000) {
      return { error: `Virheelliset tiedot palvelussa ${index + 1}.` };
    }
    services.push({ id: `service-${index+1}`, name: item.name.trim(), description: item.description.trim(), price: item.price });
  }
  if (new Set(services.map(s => s.name.toLocaleLowerCase('fi-FI'))).size !== services.length) return { error: 'Palveluilla tulee olla eri nimet.' };
  return { data: {
    id: DEMO_BUSINESS_ID, name: (data.name as string).trim(), tagline: (data.tagline as string).trim(),
    phone: (data.phone as string).trim(), email: (data.email as string).trim(),
    street: (data.street as string).trim(), postalCode: (data.postalCode as string).trim(), city: (data.city as string).trim(),
    brandColor: data.brandColor as string, notificationEmail: (data.notificationEmail as string).trim(), services,
  } };
}

export function toSettingsRow(data: BusinessSettings) {
  return {
    id: DEMO_BUSINESS_ID, name: data.name, tagline: data.tagline, phone: data.phone, email: data.email,
    street: data.street, postal_code: data.postalCode, city: data.city, brand_color: data.brandColor,
    notification_email: data.notificationEmail, services: data.services,
  };
}
