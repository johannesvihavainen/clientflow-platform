import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createSubmissionClient } from '@/lib/supabase/admin';
import { fromInquiryRow, type InquiryRow } from '@/lib/inquiry-mapper';
import { validateDemoInquiry } from '@/lib/inquiry-validation';
import { loadDemoBusiness } from '@/lib/business-server';
import { notifyBusiness } from '@/lib/email-notification';
import { verifyTurnstile } from '@/lib/turnstile-server';

const localRequestTimes = new Map<string, number[]>();

async function isOwner() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return { supabase, authorized: !error && !!process.env.CLIENTFLOW_OWNER_UID && data?.claims?.sub === process.env.CLIENTFLOW_OWNER_UID };
}

export async function GET() {
  const { supabase, authorized } = await isOwner();
  if (!authorized) return NextResponse.json({ error: 'Ei käyttöoikeutta.' }, { status: 401 });
  const { data, error } = await supabase.from('inquiries')
    .select('id,name,email,phone,vehicle_make,vehicle_model,requested_service,additional_info,status,created_at')
    .order('created_at', { ascending: false }).limit(200);
  if (error) {
    console.error('Inquiry list query failed:', error.code);
    return NextResponse.json({ error: 'Tarjouspyyntöjen lataus epäonnistui.' }, { status: 500 });
  }
  return NextResponse.json({ inquiries: (data as InquiryRow[]).map(fromInquiryRow) }, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

export async function POST(request: NextRequest) {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const configuredPublicDemo = process.env.ENABLE_PUBLIC_DEMO === 'true';
  if (!isDevelopment && !configuredPublicDemo) {
    return NextResponse.json({ error: 'Esittelylomake ei ole käytössä julkisessa ympäristössä.' }, { status: 403 });
  }
  // Public hosting must enforce both anti-bot verification and durable rate limiting.
  if (!isDevelopment && (!process.env.TURNSTILE_SECRET_KEY || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || !process.env.DEMO_RATE_LIMIT_SALT || !process.env.TURNSTILE_ALLOWED_HOSTNAME)) {
    return NextResponse.json({ error: 'Esittelylomakkeen suojaus ei ole käytössä.' }, { status: 503 });
  }
  const origin = request.headers.get('origin');
  const expectedOrigin = process.env.PUBLIC_SITE_ORIGIN || request.nextUrl.origin;
  if (!origin || origin !== expectedOrigin) return NextResponse.json({ error: 'Pyyntö hylättiin.' }, { status: 403 });
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return NextResponse.json({ error: 'Virheellinen sisältötyyppi.' }, { status: 415 });
  const raw = await request.text();
  if (raw.length > 8192) return NextResponse.json({ error: 'Liian suuri pyyntö.' }, { status: 413 });
  let input: unknown;
  try { input = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Virheellinen lomakkeen sisältö.' }, { status: 400 }); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return NextResponse.json({ error: 'Virheellinen pyyntö.' }, { status: 400 });
  const fields = input as Record<string, unknown>;
  if (fields.website !== '') return NextResponse.json({ error: 'Pyyntö hylättiin.' }, { status: 400 });

  const business = await loadDemoBusiness();
  const validated = validateDemoInquiry(input, business.services.map(s => s.name));
  if (!validated.data) return NextResponse.json({ error: validated.error }, { status: 400 });

  // Use the hosting provider's trusted forwarding headers; this is a defense in depth
  // rather than a guarantee of a trustworthy client address on arbitrary infrastructures.
  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!isDevelopment) {
    if (typeof fields.turnstileToken !== 'string' ||
        !(await verifyTurnstile(fields.turnstileToken, process.env.TURNSTILE_ALLOWED_HOSTNAME!))) {
      return NextResponse.json({ error: 'Roskapostisuojaus epäonnistui. Yritä uudelleen.' }, { status: 403 });
    }
  }

  let supabase: ReturnType<typeof createSubmissionClient>;
  try { supabase = createSubmissionClient(); }
  catch { return NextResponse.json({ error: 'Tietokantayhteys puuttuu.' }, { status: 503 }); }

  if (!isDevelopment) {
    const fingerprint = createHash('sha256').update(`${process.env.DEMO_RATE_LIMIT_SALT}:${ip}`).digest('hex');
    const { data: permitted, error: rateError } = await supabase.rpc('take_demo_rate_limit', { p_fingerprint: fingerprint });
    if (rateError || permitted !== true) return NextResponse.json({ error: rateError ? 'Pyyntöjen rajoitus ei ole käytettävissä.' : 'Liian monta pyyntöä. Kokeile myöhemmin.' }, { status: rateError ? 503 : 429 });
  } else {
    const now = Date.now();
    const recent = (localRequestTimes.get(ip) ?? []).filter(time => now - time < 15 * 60_000);
    if (recent.length >= 5) return NextResponse.json({ error: 'Liian monta pyyntöä. Kokeile myöhemmin.' }, { status: 429 });
    localRequestTimes.set(ip, [...recent, now]);
  }

  const payload = validated.data;
  const { error } = await supabase.from('inquiries').insert({
    name: payload.name, email: payload.email, phone: payload.phone,
    vehicle_make: payload.vehicleMake, vehicle_model: payload.vehicleModel,
    requested_service: payload.requestedService, additional_info: payload.additionalInfo || null,
  });
  if (error) {
    console.error('Demo inquiry insert failed:', error.code);
    return NextResponse.json({ error: 'Tietokantaan tallentaminen epäonnistui.' }, { status: 500 });
  }

  // Failure to send the notification does not invalidate the saved inquiry.
  if (business.notificationEmail) await notifyBusiness(payload, business.notificationEmail);
  return NextResponse.json({ message: 'Tarjouspyyntö tallennettu.' }, { status: 201 });
}
