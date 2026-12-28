// The publishable key is safe to use in the browser because the database
// tables are protected by the Row Level Security policies in supabase/schema.sql.
window.guideSupabase = window.supabase.createClient(
  'https://swzwabespjgfdehlmklh.supabase.co',
  'sb_publishable_MsapTH92w4-d81ONKqsCzw_Fw17kno1'
);
