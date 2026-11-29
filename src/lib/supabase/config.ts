export const ALLOWED_ADMIN_EMAIL = (
  process.env.ADMIN_PRIMARY_EMAIL || "husnuzzuhad0@gmail.com"
)
  .trim()
  .toLowerCase();

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      url.startsWith("https://") &&
      !url.includes("your-project-id") &&
      !key.includes("your-supabase-anon-key")
  );
}

export function isAllowedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ALLOWED_ADMIN_EMAIL;
}
