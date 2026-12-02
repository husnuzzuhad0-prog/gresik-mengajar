import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthenticatedStaff();

  if (!auth.configured || !auth.user) {
    redirect("/admin/login");
  }

  if (!auth.isStaff || !auth.role) {
    redirect("/admin/access-denied");
  }

  if ((auth.role as string) === "relawan") {
    redirect("/portal/relawan");
  }

  return (
    <AdminShell
      userEmail={auth.user.email || ""}
      role={auth.role}
      primaryRole={auth.primaryRole}
      permissions={auth.permissions}
    >
      {children}
    </AdminShell>
  );
}
