import type { StaffRole } from "@/types/database";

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

export const ROLE_ALLOWED_ROUTES: Record<StaffRole, string[]> = {
  super_admin: [
    "/admin",
    "/admin/berita",
    "/admin/program",
    "/admin/dokumentasi",
    "/admin/testimoni",
    "/admin/profil",
    "/admin/relawan",
    "/admin/kemitraan",
    "/admin/pesan",
    "/admin/pengaturan",
    "/admin/users",
    "/admin/smms",
    "/admin/ekosistem",
  ],
  kontributor: ["/admin", "/admin/berita", "/admin/dokumentasi", "/admin/smms"],
  pengurus: ["/admin", "/admin/relawan", "/admin/program", "/admin/kemitraan", "/admin/smms"],
};

export const ROLE_ALLOWED_TABLES: Record<StaffRole, string[]> = {
  super_admin: [
    "admin_users",
    "profiles",
    "organizational_members",
    "programs",
    "news",
    "news_categories",
    "gallery_albums",
    "galleries",
    "volunteers",
    "volunteer_profiles",
    "divisions",
    "partnerships",
    "contact_messages",
    "website_settings",
    "testimonials",
    "social_accounts",
    "social_posts",
  ],
  kontributor: ["news", "news_categories", "gallery_albums", "galleries", "social_posts"],
  pengurus: ["programs", "partnerships", "social_posts", "volunteers", "volunteer_profiles", "divisions"],
};

export function canRoleAccessRoute(role: StaffRole, pathname: string): boolean {
  if (role === "super_admin") return true;
  const allowed = ROLE_ALLOWED_ROUTES[role] || [];
  return allowed.some((route) =>
    route === "/admin"
      ? pathname === "/admin"
      : pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function canRoleAccessTable(role: StaffRole, table: string): boolean {
  if (role === "super_admin") return true;
  return (ROLE_ALLOWED_TABLES[role] || []).includes(table);
}
