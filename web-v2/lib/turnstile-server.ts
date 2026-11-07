import 'server-only';

/** The token must always be verified server-side. */
export async function verifyTurnstile(token: unknown, hostname: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || typeof token !== 'string' || token.length < 1 || token.length > 2048) return false;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
    });
    if (!response.ok) return false;
    const result: { success?: boolean; hostname?: string; action?: string } = await response.json();
    // Do not accept tokens issued for other sites or actions.
    return result.success === true && result.hostname === hostname && result.action === 'inquiry';
  } catch { return false; }
}
