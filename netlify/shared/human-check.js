// Bot check for every public form that sends an email to an address someone typed in
// (/join, The Daily, Weekend 4-3-2-1, Contact, Groups, Every Room Check, the reflection tools).
//
// Uses Cloudflare Turnstile (free). The browser side lives in /scripts/site-safety.js and adds a
// one-time `turnstile_token` to the form's JSON. Here we ask Cloudflare whether that token is real.
//
// Keys (Netlify > Project configuration > Environment variables):
//   TURNSTILE_SECRET_KEY  the secret key from Cloudflare > Turnstile > your widget.
// Until that variable exists the live site lets every sign-up through, exactly as before, so
// nothing breaks while the keys are being set up. The staging site uses Cloudflare's published
// test keys (always pass) so the whole flow can be reviewed there.
//
// If Cloudflare itself can't be reached, the sign-up is let through (and logged) rather than lost.

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TEST_SECRET = '1x0000000000000000000000000000000AA'; // Cloudflare's always-pass test secret

function secretFor(req) {
  if (process.env.TURNSTILE_SECRET_KEY) return process.env.TURNSTILE_SECRET_KEY;
  const host = new URL(req.url).hostname;
  return host.startsWith('staging--') ? TEST_SECRET : '';
}

// Returns null when the request may go ahead, or a 403 Response to send back when it may not.
export async function humanCheck(req, body) {
  const secret = secretFor(req);
  if (!secret) return null; // not set up yet: behave exactly as before

  const token = String(body?.turnstile_token || '');
  if (!token || token.length > 2048) return blocked();

  try {
    const form = new URLSearchParams({ secret, response: token });
    const ip = req.headers.get('x-nf-client-connection-ip');
    if (ip) form.set('remoteip', ip);
    const res = await fetch(VERIFY_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(5000) });
    const out = await res.json();
    if (out.success) return null;
    console.warn('Bot check failed:', (out['error-codes'] || []).join(','));
    return blocked();
  } catch (err) {
    console.error('Bot check could not reach Cloudflare; letting this one through:', err.message);
    return null;
  }
}

function blocked() {
  return new Response(JSON.stringify({
    ok: false,
    error: 'We couldn’t confirm you’re a person and not a bot. Please refresh the page and try again.'
  }), { status: 403, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
