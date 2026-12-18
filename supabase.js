const SUPABASE_URL = "https://mntdwjcshjdogifjtmzx.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_UsFeGEP1ZAbv6DTYyEOW9g_AfeoMNVD";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

// Make Supabase client accessible to all pages
window.supabaseClient = supabaseClient;
