// The publishable key is safe to use in the browser because the database
// tables are protected by the Row Level Security policies in supabase/schema.sql.
const guideAuth = { persistSession: false, detectSessionInUrl: false };
if (document.body.classList.contains('admin-view')) {
  const rememberKey = 'guidebook.admin.remember';
  const browserStorage = (name) => {
    try { return window[name]; } catch { return null; }
  };
  const authStorage = {
    getItem(key) {
      const remember = browserStorage('localStorage')?.getItem(rememberKey) === 'true';
      return browserStorage(remember ? 'localStorage' : 'sessionStorage')?.getItem(key) ?? null;
    },
    setItem(key, value) {
      const remember = browserStorage('localStorage')?.getItem(rememberKey) === 'true';
      browserStorage(remember ? 'localStorage' : 'sessionStorage')?.setItem(key, value);
    },
    removeItem(key) {
      browserStorage('localStorage')?.removeItem(key);
      browserStorage('sessionStorage')?.removeItem(key);
    }
  };
  try {
    guideAuth.storage = authStorage;
    guideAuth.storageKey = 'guidebook.admin.session';
    guideAuth.persistSession = true;
  } catch {
    // If browser storage is blocked, keep the session in memory only.
  }
}
window.guideSupabase = window.supabase.createClient(
  'https://swzwabespjgfdehlmklh.supabase.co',
  'sb_publishable_MsapTH92w4-d81ONKqsCzw_Fw17kno1',
  { auth: guideAuth }
);
