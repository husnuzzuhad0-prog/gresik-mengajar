"use client";

import React, { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import type { Division } from "@/types/database";
import { Badge, Card } from "@/components/ui/primitives";

export interface PublicVolunteerCard {
  id: string;
  full_name: string;
  volunteer_code: string | null;
  photo_url: string | null;
  institution: string | null;
  division_name: string | null;
  joined_year: number | null;
}

const PAGE_SIZE = 12;

export function DirectoryClient({
  volunteers,
  divisions,
}: {
  volunteers: PublicVolunteerCard[];
  divisions: Division[];
}) {
  const [search, setSearch] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [page, setPage] = useState(1);

  const years = useMemo(() => {
    const set = new Set<number>();
    volunteers.forEach((v) => {
      if (v.joined_year) set.add(v.joined_year);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [volunteers]);

  const filtered = useMemo(() => {
    return volunteers.filter((v) => {
      if (
        search.trim() &&
        !v.full_name.toLowerCase().includes(search.trim().toLowerCase()) &&
        !(v.volunteer_code || "")
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      if (divisionFilter !== "all" && v.division_name !== divisionFilter) {
        return false;
      }
      if (yearFilter !== "all" && String(v.joined_year) !== yearFilter) {
        return false;
      }
      return true;
    });
  }, [volunteers, search, divisionFilter, yearFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="sm:col-span-6 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nama atau ID Relawan (contoh: GM-2026-0001)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#1E88E5]"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={divisionFilter}
            onChange={(e) => {
              setDivisionFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
          >
            <option value="all">Semua Divisi</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
          >
            <option value="all">Semua Tahun Bergabung</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                Angkatan {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Kartu Relawan */}
      {paginated.length === 0 ? (
        <Card className="p-12 text-center text-slate-500">
          <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="font-semibold">
            Belum ada relawan aktif yang ditampilkan pada direktori publik.
          </p>
          <p className="text-xs mt-1">
            Relawan akan tampil otomatis setelah diverifikasi, diaktifkan, dan
            menyetujui publikasi direktori.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {paginated.map((v) => (
            <Card
              key={v.id}
              className="overflow-hidden flex flex-col hover:shadow-lg transition-all"
            >
              <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#0F294A] to-[#1E88E5] relative overflow-hidden">
                {v.photo_url ? (
                  <img
                    src={v.photo_url}
                    alt={v.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-4xl font-extrabold text-white/90">
                    {v.full_name.charAt(0)}
                  </div>
                )}
                {v.volunteer_code && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#0F294A]/90 backdrop-blur-xs px-3 py-1 text-[11px] font-bold text-white border border-white/20">
                    {v.volunteer_code}
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h2 className="text-base font-extrabold text-[#0F294A]">
                  {v.full_name}
                </h2>
                {v.division_name && (
                  <div className="mt-1.5">
                    <Badge variant="blue" className="text-[11px]">
                      {v.division_name}
                    </Badge>
                  </div>
                )}
                {v.institution && (
                  <p className="mt-2.5 text-xs text-slate-500">
                    {v.institution}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx + 1)}
              className={`h-9 w-9 rounded-xl text-xs font-bold cursor-pointer ${
                page === idx + 1
                  ? "bg-[#0F294A] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
