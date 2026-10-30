/** ClientFlow demo data contract. No real customer data should be used in this MVP. */
export const INQUIRY_STATUSES = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export type FilterType = InquiryStatus | 'All';

export interface CreateInquiryData {
  name: string;
  email: string;
  phone: string;
  vehicleMake: string;
  vehicleModel: string;
  requestedService: string;
  additionalInfo?: string;
}

export interface Inquiry extends CreateInquiryData {
  id: string;
  status: InquiryStatus;
  createdAt: string; // Stored as ISO-8601 string, not a Date object.
}

export function isInquiryStatus(value: unknown): value is InquiryStatus {
  return typeof value === 'string' && INQUIRY_STATUSES.some((status) => status === value);
}

export function getFilterLabel(value: FilterType): string {
  return value === 'All' ? 'All Statuses' : value;
}
