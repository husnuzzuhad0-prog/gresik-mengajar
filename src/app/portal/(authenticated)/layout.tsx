import { redirect } from "next/navigation";
import { getDomsSession } from "@/lib/doms-auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { PortalShell } from "@/components/portal/PortalShell";

export const dynamic = "force-dynamic";

export default async function PortalAuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getDomsSession();
  if (!session.user || !session.account) {
    redirect("/login");
  }

  if (session.account.account_status !== "active") {
    redirect("/portal/nonaktif");
  }

  // Jika active_role adalah relawan, wajib sudah disetujui & aktif
  if (session.account.active_role === "relawan") {
    if (
      !session.volunteer ||
      session.volunteer.verification_status !== "approved"
    ) {
      redirect("/portal/status-pendaftaran");
    }
    if (session.volunteer.membership_status !== "active") {
      redirect("/portal/nonaktif");
    }
  }

  const admin = createServiceClient();
  const { count: unreadNotifications } = await admin
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .or(`user_id.eq.${session.account.id},user_id.is.null`)
    .eq("is_read", false);

  return (
    <PortalShell
      fullName={session.volunteer?.full_name || session.account.full_name}
      email={session.account.email}
      primaryRole={session.account.primary_role}
      activeRole={session.account.active_role}
      volunteerCode={session.volunteer?.volunteer_code}
      unreadNotifications={unreadNotifications ?? 0}
    >
      {children}
    </PortalShell>
  );
}
