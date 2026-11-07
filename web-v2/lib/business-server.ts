import 'server-only';
import { createSubmissionClient } from './supabase/admin';
import { DEFAULT_BUSINESS, normalizeBusiness } from './business-settings';
import type { BusinessSettings } from './business-types';

/** Server-only, never sends the secret key or the notification email to the browser. */
export async function loadDemoBusiness(): Promise<BusinessSettings> {
  try {
    const { data, error } = await createSubmissionClient()
      .from('business_settings').select('*').eq('id', 'demo').maybeSingle();
    if (error) {
      console.error('Business settings query failed:', error.code);
      return DEFAULT_BUSINESS;
    }
    return data ? normalizeBusiness(data) : DEFAULT_BUSINESS;
  } catch {
    return DEFAULT_BUSINESS;
  }
}
