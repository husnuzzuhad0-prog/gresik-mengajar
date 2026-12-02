"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, MapPin, Users } from "lucide-react";
import type { DomsRole, Program } from "@/types/database";
import { Badge, Button, Card } from "@/components/ui/primitives";

export function PortalProgramClient({
  programs,
  joinedProgramIds,
  activeRole,
}: {
  programs: Program[];
  joinedProgramIds: string[];
  activeRole: DomsRole;
}) {
  const [joined, setJoined] = useState<string[]>(joinedProgramIds);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const handleJoin = async (programId: string) => {
    setLoadingId(programId);
    setMsg(null);
    try {
      const res = await fetch("/api/portal/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "join_program",
          payload: { program_id: programId, role_in_program: "pelaksana" },
        }),
      });
      if (res.ok) {
        setJoined((prev) => [...prev, programId]);
        setMsg("Kesediaan Anda mengikuti program berhasil dicatat!");
      }
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Program Gresik Mengajar
          </h1>
          <p className="text-sm text-slate-500">
            Lihat daftar program aktif dan nyatakan kesediaan Anda untuk
            berpartisipasi.
          </p>
        </div>
        {(activeRole === "pengurus" || activeRole === "super_admin") && (
          <Link
            href="/admin/program"
            className="rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E88E5]"
          >
            Kelola Program (Pengurus)
          </Link>
        )}
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {programs.map((p) => {
          const isJoined = joined.includes(p.id);
          return (
            <Card key={p.id} className="overflow-hidden flex flex-col">
              <div className="h-44 bg-slate-100 relative">
                <img
                  src={
                    p.cover_image_url ||
                    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80"
                  }
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
                <Badge
                  variant={p.status === "active" ? "green" : "blue"}
                  className="absolute top-3 left-3 bg-white/95"
                >
                  {p.status}
                </Badge>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-bold text-base text-[#0F294A]">
                    {p.name}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-3">
                    {p.short_description}
                  </p>
                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                      <span>{p.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#1E88E5]" />
                      <span>{p.schedule}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{p.beneficiaries}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Link
                    href={`/program/${p.slug}`}
                    className="flex-1 text-center rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Detail
                  </Link>
                  {isJoined ? (
                    <span className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Terdaftar</span>
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="accent"
                      disabled={loadingId === p.id}
                      onClick={() => handleJoin(p.id)}
                      className="flex-1"
                    >
                      Ikuti Program
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
