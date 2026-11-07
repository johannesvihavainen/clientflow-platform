import 'server-only';
import { createClient } from '@supabase/supabase-js';

/** Used solely by the DEVELOPMENT-ONLY demo submission endpoint.
 * Secret keys bypass RLS; never import this module into client code.
 */
export function createSubmissionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error('Supabase-palvelinyhteys puuttuu.');
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
