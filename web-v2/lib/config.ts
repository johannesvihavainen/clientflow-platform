/** Kokonaan kuvitteellinen yritys ClientFlow'n suomenkieliseen esittelyyn. */
export const BUSINESS_INFO = {
  name: 'Pohjolan Autopesu',
  tagline: 'Autosi ansaitsee parasta huolenpitoa',
  phone: '040 000 0000',
  email: 'asiakaspalvelu@example.com',
  address: { street: 'Esimerkkikatu 12', city: 'Lahti', zipCode: '15110', country: 'Suomi' },
  social: { facebook: '', instagram: '' },
} as const;

export const SERVICES = [
  { id: 'exterior', name: 'Ulkopesu ja viimeistely', description: 'Huolellinen käsinpesu, vanteiden puhdistus ja suojaava viimeistely.', price: 95 },
  { id: 'interior', name: 'Sisäpuhdistus', description: 'Penkkien, mattojen, kojelaudan ja sisäpintojen perusteellinen puhdistus.', price: 145 },
  { id: 'full', name: 'Täyspuhdistus', description: 'Auton sisä- ja ulkopintojen kattava puhdistus samassa paketissa.', price: 225 },
] as const;

export const SERVICE_OPTIONS: string[] = SERVICES.map((service) => service.name);
