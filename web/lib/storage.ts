import type { CreateInquiryData, Inquiry, InquiryStatus } from './types';
import { isInquiryStatus } from './types';

/** Browser-only local demo storage. Never store real customers here. */
export const STORAGE_KEY = 'ClientFlowInquiries';
export const INQUIRIES_UPDATED_EVENT = 'clientflow-inquiries-updated';

const names = [
  'Alex Morgan', 'Taylor Reed', 'Jordan Parker', 'Casey Blake',
  'Avery Thompson', 'Riley Davis', 'Sam Carter', 'Jamie Brooks',
  'Morgan Ellis', 'Drew Taylor', 'Robin Collins', 'Charlie Lane',
];
const vehicles = [
  ['Toyota', 'Camry'], ['Honda', 'Civic'], ['BMW', '3 Series'],
  ['Audi', 'A4'], ['Ford', 'Focus'], ['Volvo', 'XC60'],
  ['Lexus', 'IS'], ['Tesla', 'Model 3'], ['Toyota', 'Corolla'],
  ['Mercedes-Benz', 'C-Class'], ['Honda', 'Accord'], ['Volkswagen', 'Golf'],
];
const statuses: InquiryStatus[] = [
  'New', 'Contacted', 'Quoted', 'Won', 'Lost', 'New',
  'Contacted', 'Quoted', 'Won', 'New', 'Contacted', 'New',
];

export function createDemoInquiries(): Inquiry[] {
  return names.map((name, index) => ({
    id: `demo-${index + 1}`,
    name,
    email: `demo${index + 1}@example.com`,
    phone: `555-010-${String(index + 1).padStart(2, '0')}`,
    vehicleMake: vehicles[index][0],
    vehicleModel: vehicles[index][1],
    requestedService: ['Exterior Detailing', 'Interior Detailing', 'Full Detail'][index % 3],
    additionalInfo: index % 3 === 0 ? 'Fictional sample inquiry for the sales demonstration.' : '',
    status: statuses[index],
    createdAt: new Date(Date.UTC(2026, 9, 15 + index, 10, 0, 0)).toISOString(),
  }));
}

function isInquiry(value: unknown): value is Inquiry {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.email === 'string' &&
    typeof record.phone === 'string' &&
    typeof record.vehicleMake === 'string' &&
    typeof record.vehicleModel === 'string' &&
    typeof record.requestedService === 'string' &&
    typeof record.createdAt === 'string' &&
    !Number.isNaN(Date.parse(record.createdAt)) &&
    isInquiryStatus(record.status)
  );
}

function notifyListeners(): void {
  window.dispatchEvent(new Event(INQUIRIES_UPDATED_EVENT));
}

/** Reads the demo list. Seeds exactly once, including before the first submission. */
export function loadInquiries(): Inquiry[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      const seeded = createDemoInquiries();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isInquiry);
  } catch {
    // Never silently overwrite existing customer-submitted demo data on errors.
    return [];
  }
}

export function saveInquiries(inquiries: Inquiry[]): void {
  if (typeof window === 'undefined') throw new Error('Browser storage is unavailable');
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(inquiries));
  notifyListeners();
}

export function addInquiry(data: CreateInquiryData): Inquiry {
  if (!data.name.trim() || !data.email.trim() || !data.phone.trim() ||
      !data.vehicleMake.trim() || !data.vehicleModel.trim() || !data.requestedService.trim()) {
    throw new Error('Please complete all required fields.');
  }
  const inquiry: Inquiry = {
    ...data,
    name: data.name.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    vehicleMake: data.vehicleMake.trim(),
    vehicleModel: data.vehicleModel.trim(),
    id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `demo-${Date.now()}-${Math.random()}`,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  saveInquiries([inquiry, ...loadInquiries()]);
  return inquiry;
}

export function changeInquiryStatus(id: string, status: InquiryStatus): Inquiry[] {
  const inquiries = loadInquiries();
  if (!inquiries.some((inquiry) => inquiry.id === id)) throw new Error('Inquiry not found.');
  const updated = inquiries.map((inquiry) => inquiry.id === id ? { ...inquiry, status } : inquiry);
  saveInquiries(updated);
  return updated;
}
