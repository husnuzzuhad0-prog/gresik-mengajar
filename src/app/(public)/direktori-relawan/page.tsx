import type { Metadata } from "next";
import { Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/primitives";
import {
  DirectoryClient,
  type PublicVolunteerCard,
} from "@/components/directory/DirectoryClient";
import type { Division } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Relawan Gresik Mengajar",
  description:
    "Direktori resmi relawan aktif komunitas sosial dan pendidikan Gresik Mengajar.",
};

export default async function DirektoriRelawanPage() {
  let volunteers: PublicVolunteerCard[] = [];
  let divisions: Division[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [{ data: volRows }, { data: divRows }] = await Promise.all([
      supabase
        .from("volunteer_profiles")
        .select(
          "id, full_name, volunteer_code, photo_url, institution, preferred_division, show_institution_public, show_division_public, joined_at, division:divisions(name)"
        )
        .eq("verification_status", "approved")
        .eq("membership_status", "active")
        .eq("agreed_public_directory", true)
        .order("volunteer_code", { ascending: true }),
      supabase.from("divisions").select("*").order("name"),
    ]);

    divisions = (divRows as Division[]) || [];
    volunteers = (volRows || []).map((row) => {
      const divObj = Array.isArray(row.division)
        ? row.division[0]
        : row.division;
      return {
        id: row.id,
        full_name: row.full_name,
        volunteer_code: row.volunteer_code,
        photo_url: row.photo_url,
        institution: row.show_institution_public ? row.institution : null,
        division_name: row.show_division_public
          ? divObj?.name || row.preferred_division || null
          : null,
        joined_year: row.joined_at
          ? new Date(row.joined_at).getFullYear()
          : null,
      };
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Relawan Gresik Mengajar" }]} />

      <div className="mb-10 max-w-3xl">
        <Badge variant="blue" className="mb-3">
          <Users className="h-3.5 w-3.5" />
          <span>Direktori Resmi Anggota</span>
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F294A]">
          RELAWAN GRESIK MENGAJAR
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Profil relawan aktif yang telah terverifikasi dan berkontribusi dalam
          gerakan pendidikan di Kabupaten Gresik.
        </p>
      </div>

      <DirectoryClient volunteers={volunteers} divisions={divisions} />
    </div>
  );
}
