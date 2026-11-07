import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { normalizeBusiness, toSettingsRow, validateSettings } from '@/lib/business-settings';

async function ownerClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return { supabase, authorized: !error && !!process.env.CLIENTFLOW_OWNER_UID && data?.claims?.sub === process.env.CLIENTFLOW_OWNER_UID };
}

export async function PATCH(request: Request) {
  const origin = request.headers.get('origin');
  const expected = process.env.PUBLIC_SITE_ORIGIN || new URL(request.url).origin;
  if (!origin || origin !== expected) return NextResponse.json({ error: 'Pyyntö hylättiin.' }, { status: 403 });
  const { supabase, authorized } = await ownerClient();
  if (!authorized) return NextResponse.json({ error: 'Ei käyttöoikeutta.' }, { status: 401 });
  if (!request.headers.get('content-type')?.startsWith('application/json')) return NextResponse.json({ error: 'Virheellinen sisältötyyppi.' }, { status: 415 });
  const content = await request.text();
  if (content.length > 16000) return NextResponse.json({ error: 'Liian suuri pyyntö.' }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(content); } catch { return NextResponse.json({ error: 'Virheellinen sisältö.' }, { status: 400 }); }
  const parsed = validateSettings(body);
  if (!parsed.data) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { data, error } = await supabase.from('business_settings').update(toSettingsRow(parsed.data)).eq('id','demo').select('*').maybeSingle();
  if (error) {
    console.error('Settings update failed:', error.code);
    return NextResponse.json({ error: 'Yrityksen tietojen tallennus epäonnistui.' }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: 'Yrityksen asetuksia ei löytynyt. Suorita SQL-asennus.' }, { status: 404 });
  return NextResponse.json({ business: normalizeBusiness(data) }, { headers: { 'Cache-Control': 'private, no-store' } });
}
