/** Fictional business configuration for the local ClientFlow sales demonstration. */
export const BUSINESS_INFO = {
  name: 'Nordic Auto Detail',
  tagline: 'Premium care at your door',
  phone: '(555) 123-4567',
  email: 'hello@example.com',
  address: { street: '123 Demo Street', city: 'Seattle', zipCode: '98101', country: 'United States' },
  social: { facebook: '', instagram: '' },
} as const;

export const SERVICES = [
  { id: 'exterior', name: 'Exterior Detailing', description: 'A meticulous exterior wash, wheels and protective finish.', price: 95 },
  { id: 'interior', name: 'Interior Detailing', description: 'Deep cleaning for seats, dashboard, carpets and surfaces.', price: 145 },
  { id: 'full', name: 'Full Detail', description: 'Complete inside-and-out care for your vehicle.', price: 225 },
] as const;

export const SERVICE_OPTIONS = SERVICES.map((service) => service.name);
