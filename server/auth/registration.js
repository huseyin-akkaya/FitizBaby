import { env } from '../config.js';

// Public Neon Auth endpoint for the demo. Other deployments must supply their own.
export const requiresCode = env.NODE_ENV === 'production' || Boolean(env.NEON_AUTH_URL);
const endpoint = env.NEON_AUTH_URL ?? (env.APP_PUBLIC_URL === 'https://fitizbaby-demo.onrender.com'
  ? 'https://ep-dry-mode-bhc4ruz9.neonauth.c-10.eu-central-1.aws.neon.tech/neondb/auth' : undefined);

const cooldowns = new Map();
function fail(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
  return false;
}
export async function registrationOtp(res, email, otp) {
  const sending = otp === undefined;
  const limited = () => fail(res, 429, 'OTP_LIMIT', 'Biraz bekleyip tekrar dene. Gereksiz posta klasörüne de bak.');
  if (sending) {
    const now = Date.now();
    for (const [address, until] of cooldowns) if (until <= now) cooldowns.delete(address);
    if (cooldowns.has(email) || cooldowns.size >= 100) return limited();
    cooldowns.set(email, now + 60000);
  }
  try {
    if (!endpoint) throw new Error('Not configured');
    const response = await fetch(endpoint + (sending ? '/email-otp/send-verification-otp' : '/sign-in/email-otp'), {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000),
      headers: { 'Content-Type': 'application/json', Origin: env.APP_PUBLIC_URL },
      body: JSON.stringify(sending ? { email, type: 'sign-in' } : { email, otp }),
    });
    if (response.status === 429) return limited();
    const data = await response.json();
    // Never forward the Neon session, cookies or error details to the browser.
    if (response.ok && (sending ? data.success === true :
      data.user?.emailVerified === true && data.user.email === email)) return true;
    if (!sending && [400, 401, 403].includes(response.status)) {
      return fail(res, 400, 'INVALID_CODE', 'Kod hatalı veya süresi dolmuş. E-postanı kontrol et ya da yeni kod iste.');
    }
  } catch {
    // No account is created when verification is unavailable.
  }
  return fail(res, 503, 'VERIFICATION_UNAVAILABLE', 'E-posta doğrulaması şu anda yapılamıyor. Biraz sonra tekrar dene.');
}
