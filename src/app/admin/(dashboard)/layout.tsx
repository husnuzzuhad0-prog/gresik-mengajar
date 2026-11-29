import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthenticatedAdmin();

  if (!auth.configured || !auth.user) {
    redirect("/admin/login");
  }

  if (!auth.isAdmin) {
    redirect("/admin/access-denied");
  }

  return (
    <AdminShell userEmail={auth.user.email || "husnuzzuhad0@gmail.com"}>
      {children}
    </AdminShell>
  );
}
