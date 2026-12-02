import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isAllowedAdminEmail, isSupabaseConfigured } from "./config";
import type { StaffRole } from "@/types/database";

export async function createClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component read-only context; proxy handles session refresh.
        }
      },
    },
  });
}

export async function getAuthenticatedStaff() {
  if (!isSupabaseConfigured()) {
    return {
      configured: false as const,
      user: null,
      role: null as StaffRole | null,
      isStaff: false,
      isAdmin: false,
      error: "Supabase belum dikonfigurasi.",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return {
        configured: true as const,
        user: null,
        role: null as StaffRole | null,
        isStaff: false,
        isAdmin: false,
        error: "Belum login.",
      };
    }

    if (isAllowedAdminEmail(user.email)) {
      return {
        configured: true as const,
        user,
        role: "super_admin" as StaffRole,
        primaryRole: "super_admin" as StaffRole,
        permissions: ["*"],
        isStaff: true,
        isAdmin: true,
        error: null,
      };
    }

    const { data: staffRecord } = await supabase
      .from("admin_users")
      .select("id, email, role, permissions, is_active")
      .ilike("email", user.email)
      .eq("is_active", true)
      .maybeSingle();

    if (
      staffRecord &&
      (staffRecord.role === "kontributor" || staffRecord.role === "pengurus")
    ) {
      // Cek active_role dari user_accounts jika user sedang berpindah role
      const { data: ua } = await supabase
        .from("user_accounts")
        .select("active_role")
        .eq("id", user.id)
        .maybeSingle();

      const effectiveRole =
        ua?.active_role &&
        ["pengurus", "kontributor", "relawan"].includes(ua.active_role)
          ? ua.active_role
          : staffRecord.role;

      return {
        configured: true as const,
        user,
        role: effectiveRole as StaffRole,
        primaryRole: staffRecord.role as StaffRole,
        permissions: (staffRecord.permissions as string[]) || [
          "relawan",
          "program",
          "kemitraan",
          "smms",
        ],
        isStaff: true,
        isAdmin: false,
        error: null,
      };
    }

    return {
      configured: true as const,
      user,
      role: null as StaffRole | null,
      isStaff: false,
      isAdmin: false,
      error: "Email tidak terdaftar sebagai pengelola atau dinonaktifkan.",
    };
  } catch {
    return {
      configured: true as const,
      user: null,
      role: null as StaffRole | null,
      isStaff: false,
      isAdmin: false,
      error: "Gagal memverifikasi sesi pengguna.",
    };
  }
}

export async function getAuthenticatedAdmin() {
  return getAuthenticatedStaff();
}
