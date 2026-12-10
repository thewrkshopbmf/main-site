// Admin pages: require 2-step verification.
// Loaded in the <head> of every page in /admin. If someone is signed in but hasn't entered his
// 6-digit authenticator code this session, he's sent to the login page to enter it (or set it up),
// then brought straight back. Not signed in at all? The page's own check asks him to log in.
// The real lock is in the database (supabase/migrations/20261210_admin_requires_2fa.sql):
// admin data only opens to a session that passed the code.
import { supabase } from './supabaseClient.js';

const root = document.documentElement;
root.style.visibility = 'hidden';

(async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { root.style.visibility = ''; return; }

    const { data: aal, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) throw error;
    if (aal.currentLevel === 'aal2') { root.style.visibility = ''; return; }

    const next = location.pathname + location.search;
    location.replace('/login.html?next=' + encodeURIComponent(next));
  } catch (err) {
    console.error('Admin 2-step check failed:', err);
    root.style.visibility = '';
  }
})();
