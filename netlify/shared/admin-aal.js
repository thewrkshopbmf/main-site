// Admin server actions (Page Editor saves, push notifications) need a sign-in that passed
// 2-step verification. Supabase puts that in the session token as "aal": "aal2".
// Call this only AFTER the token has been checked with Supabase (auth.getUser), so its contents
// are known to be genuine.
export function passedTwoStep(jwt) {
  try {
    const part = String(jwt || '').split('.')[1] || '';
    const claims = JSON.parse(Buffer.from(part.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    return claims.aal === 'aal2';
  } catch {
    return false;
  }
}

export const TWO_STEP_MESSAGE = '2-step verification is required for admin actions. Please log in again and enter your 6-digit code.';
