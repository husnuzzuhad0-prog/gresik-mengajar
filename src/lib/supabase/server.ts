import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isAllowedAdminEmail, isSupabaseConfigured } from "./config";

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

export async function getAuthenticatedAdmin() {
  if (!isSupabaseConfigured()) {
    return {
      configured: false as const,
      user: null,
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

    if (error || !user) {
      return {
        configured: true as const,
        user: null,
        isAdmin: false,
        error: "Belum login.",
      };
    }

    if (!isAllowedAdminEmail(user.email)) {
      return {
        configured: true as const,
        user,
        isAdmin: false,
        error: "Email tidak memiliki hak akses administrator.",
      };
    }

    const { data: adminRecord } = await supabase
      .from("admin_users")
      .select("id, email, is_active, role")
      .ilike("email", user.email!)
      .maybeSingle();

    if (adminRecord && !adminRecord.is_active) {
      return {
        configured: true as const,
        user,
        isAdmin: false,
        error: "Akun administrator dinonaktifkan.",
      };
    }

    return {
      configured: true as const,
      user,
      isAdmin: true,
      error: null,
    };
  } catch {
    return {
      configured: true as const,
      user: null,
      isAdmin: false,
      error: "Gagal memverifikasi sesi administrator.",
    };
  }
}
