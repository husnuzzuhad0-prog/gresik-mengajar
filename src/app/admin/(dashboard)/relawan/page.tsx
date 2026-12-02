import { createServiceClient } from "@/lib/supabase/admin";
import { VolunteerManager } from "@/components/admin/VolunteerManager";
import type {
  ActivitySchedule,
  Certificate,
  ContributionHistory,
  Division,
  Program,
  VolunteerEducation,
  VolunteerExperience,
  VolunteerProfile,
  WorkPlan,
} from "@/types/database";
import type { WorkPlanConfirmationRow } from "@/components/admin/VolunteerHubExtensions";

export const dynamic = "force-dynamic";

export default async function AdminRelawanPage() {
  const admin = createServiceClient();
  const [
    { data: volunteers },
    { data: divisions },
    { data: programs },
    { data: schedules },
    { data: workPlans },
    { data: confirmations },
    { data: contributions },
    { data: certificates },
    { data: educations },
    { data: experiences },
  ] = await Promise.all([
    admin
      .from("volunteer_profiles")
      .select("*, division:divisions(*)")
      .order("created_at", { ascending: false }),
    admin.from("divisions").select("*").order("name"),
    admin.from("programs").select("*").order("name"),
    admin
      .from("activity_schedules")
      .select("*")
      .order("event_date", { ascending: true }),
    admin
      .from("work_plans")
      .select("*")
      .order("created_at", { ascending: false }),
    admin
      .from("work_plan_confirmations")
      .select("*")
      .order("created_at", { ascending: false }),
    admin
      .from("contribution_histories")
      .select("*")
      .order("activity_date", { ascending: false }),
    admin
      .from("certificates")
      .select("*")
      .order("issued_at", { ascending: false }),
    admin.from("volunteer_educations").select("*"),
    admin.from("volunteer_experiences").select("*"),
  ]);

  const volList = (volunteers as VolunteerProfile[]) || [];
  const enrichedConfirmations: WorkPlanConfirmationRow[] = (
    confirmations || []
  ).map((c) => {
    const v = volList.find((vol) => vol.user_id === c.user_id);
    return {
      ...c,
      volunteer_name: v?.full_name || "Relawan",
      volunteer_code: v?.volunteer_code || null,
    };
  });

  const educationsByVol: Record<string, VolunteerEducation[]> = {};
  (educations || []).forEach((ed) => {
    const vid = ed.volunteer_id;
    educationsByVol[vid] = educationsByVol[vid] || [];
    educationsByVol[vid].push(ed as VolunteerEducation);
  });

  const experiencesByVol: Record<string, VolunteerExperience[]> = {};
  (experiences || []).forEach((ex) => {
    const vid = ex.volunteer_id;
    experiencesByVol[vid] = experiencesByVol[vid] || [];
    experiencesByVol[vid].push(ex as VolunteerExperience);
  });

  return (
    <VolunteerManager
      initialVolunteers={volList}
      divisions={(divisions as Division[]) || []}
      programs={(programs as Program[]) || []}
      initialSchedules={(schedules as ActivitySchedule[]) || []}
      initialWorkPlans={(workPlans as WorkPlan[]) || []}
      initialConfirmations={enrichedConfirmations}
      initialContributions={(contributions as ContributionHistory[]) || []}
      initialCertificates={(certificates as Certificate[]) || []}
      educationsByVol={educationsByVol}
      experiencesByVol={experiencesByVol}
    />
  );
}
