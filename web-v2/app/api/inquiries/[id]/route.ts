import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isInquiryStatus } from '@/lib/types';


export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get('origin');
  const expected = process.env.PUBLIC_SITE_ORIGIN || new URL(request.url).origin;
  if (!origin || origin !== expected) return NextResponse.json({ error: 'Pyyntö hylättiin.' }, { status: 403 });
  const supabase = await createClient();
  const { data: claims, error: authError } = await supabase.auth.getClaims();
  if (authError || !process.env.CLIENTFLOW_OWNER_UID || claims?.claims?.sub !== process.env.CLIENTFLOW_OWNER_UID) {
    return NextResponse.json({ error: 'Ei käyttöoikeutta.' }, { status: 401 });
  }
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: 'Virheellinen tunniste.' }, { status: 400 });
  }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return NextResponse.json({ error: 'Virheellinen sisältötyyppi.' }, { status: 415 });
  }
  let input: unknown;
  try { input = await request.json(); } catch {
    return NextResponse.json({ error: 'Virheellinen pyyntö.' }, { status: 400 });
  }
  if (!input || typeof input !== 'object' || !('status' in input) || !isInquiryStatus(input.status)) {
    return NextResponse.json({ error: 'Tuntematon tila.' }, { status: 400 });
  }
  const { data, error } = await supabase.from('inquiries')
    .update({ status: input.status }).eq('id', id).select('id,status').maybeSingle();
  if (error) {
    console.error('Inquiry status update failed:', error.code);
    return NextResponse.json({ error: 'Tilan tallennus epäonnistui.' }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: 'Pyyntöä ei löytynyt.' }, { status: 404 });
  return NextResponse.json({ status: data.status }, { headers: { 'Cache-Control': 'private, no-store' } });
}
