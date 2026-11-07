export interface ServiceConfig {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface BusinessSettings {
  id: string;
  name: string;
  tagline: string;
  phone: string;
  email: string;
  street: string;
  postalCode: string;
  city: string;
  brandColor: string;
  notificationEmail: string;
  services: ServiceConfig[];
}

/** Public data intentionally omits the private notification email. */
export type PublicBusiness = Omit<BusinessSettings, 'notificationEmail'>;
export function publicBusiness(value: BusinessSettings): PublicBusiness {
  const { notificationEmail: _private, ...publicData } = value;
  void _private;
  return publicData;
}
