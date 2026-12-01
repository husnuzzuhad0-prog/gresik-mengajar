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

  return (
    <AdminShell
      userEmail={auth.user.email || ""}
      role={auth.role}
    >
      {children}
    </AdminShell>
  );
}
