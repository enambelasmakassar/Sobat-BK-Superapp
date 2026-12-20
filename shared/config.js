// Konfigurasi bersama Super App. Satu-satunya tempat yang perlu diubah bila URL berubah.
window.SUPERAPP_CONFIG = {
  // === SATU-SATUNYA TEMPAT mengganti project Supabase ===
  SUPABASE_URL: "https://fvgbqgqwkyziqejujprx.supabase.co",
  // anon / publishable key (Settings -> API Keys). Aman berada di frontend.
  SUPABASE_ANON_KEY: "sb_publishable_SkO4bAkRwNdkrewZFXfy6A_tdnz2x1S",
  // Alamat edge function: SUPABASE_URL + /functions/v1/<nama-function>
  fn: function (nama) { return this.SUPABASE_URL + "/functions/v1/" + nama; },

  // Edge function login terpusat (lihat supabase/functions/superapp-api)
  get API_URL() { return this.fn("superapp-api"); },
  SESSION_KEY: "superapp_session"
};
