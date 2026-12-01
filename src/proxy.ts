import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  canRoleAccessRoute,
  isAllowedAdminEmail,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import type { StaffRole } from "@/types/database";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const isAuthPage =
    pathname === "/admin/login" ||
    pathname === "/admin/staff-login" ||
    pathname === "/admin/access-denied";

  if (!isSupabaseConfigured()) {
    if (pathname.startsWith("/admin") && !isAuthPage) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let userRole: StaffRole | null = null;
  if (user?.email) {
    if (isAllowedAdminEmail(user.email)) {
      userRole = "super_admin";
    } else {
      const { data: staffRecord } = await supabase
        .from("admin_users")
        .select("role, is_active")
        .ilike("email", user.email)
        .eq("is_active", true)
        .maybeSingle();

      if (
        staffRecord &&
        (staffRecord.role === "kontributor" || staffRecord.role === "pengurus")
      ) {
        userRole = staffRecord.role as StaffRole;
      }
    }
  }

  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute && !isAuthPage) {
    if (!user) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!userRole) {
      return NextResponse.redirect(
        new URL("/admin/access-denied", request.url)
      );
    }

    if (!canRoleAccessRoute(userRole, pathname)) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  if (
    (pathname === "/admin/login" || pathname === "/admin/staff-login") &&
    user
  ) {
    if (userRole) {
      return NextResponse.redirect(new URL("/admin", request.url));
    } else {
      return NextResponse.redirect(
        new URL("/admin/access-denied", request.url)
      );
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
