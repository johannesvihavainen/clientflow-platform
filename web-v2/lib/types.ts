/** Tietokannan tilakoodit säilyvät englanniksi yhteensopivuuden vuoksi. */
export const INQUIRY_STATUSES = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export type FilterType = InquiryStatus | 'All';

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  New: 'Uusi',
  Contacted: 'Otettu yhteyttä',
  Quoted: 'Tarjous lähetetty',
  Won: 'Voitettu',
  Lost: 'Hävitty',
};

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
  createdAt: string;
}

export function isInquiryStatus(value: unknown): value is InquiryStatus {
  return typeof value === 'string' && INQUIRY_STATUSES.some((s) => s === value);
}

export function getFilterLabel(value: FilterType): string {
  return value === 'All' ? 'Kaikki tilat' : STATUS_LABELS[value];
}
