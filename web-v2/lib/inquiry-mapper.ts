import type { Inquiry, InquiryStatus } from './types';

export interface InquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  vehicle_make: string | null;
  vehicle_model: string | null;
  requested_service: string;
  additional_info: string | null;
  status: InquiryStatus;
  created_at: string;
}

export function fromInquiryRow(row: InquiryRow): Inquiry {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? '',
    vehicleMake: row.vehicle_make ?? '',
    vehicleModel: row.vehicle_model ?? '',
    requestedService: row.requested_service,
    additionalInfo: row.additional_info ?? '',
    status: row.status,
    createdAt: row.created_at,
  };
}
