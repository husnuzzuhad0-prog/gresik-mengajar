"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Film, Image as ImageIcon, MapPin, X } from "lucide-react";
import type { GalleryAlbum, GalleryItem } from "@/types/database";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDateIndo } from "@/lib/utils";

export function GalleryClient({
  albums,
  items,
}: {
  albums: GalleryAlbum[];
  items: GalleryItem[];
}) {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>("all");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const years = useMemo(() => {
    const set = new Set<number>(items.map((i) => i.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [items]);

  const categories = useMemo(() => {
    const set = new Set<string>(items.map((i) => i.category));
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedYear !== "all" && String(item.year) !== selectedYear)
        return false;
      if (selectedCategory !== "all" && item.category !== selectedCategory)
        return false;
      if (selectedAlbumId !== "all" && item.album_id !== selectedAlbumId)
        return false;
      return true;
    });
  }, [items, selectedYear, selectedCategory, selectedAlbumId]);

  return (
    <div className="space-y-10">
      {/* Album Dokumentasi */}
      {albums.length > 0 && (
        <section>
          <h2 className="text-xl font-extrabold text-[#0F294A] mb-4">
            Album Dokumentasi
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => {
              const isSelected = selectedAlbumId === album.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() =>
                    setSelectedAlbumId(isSelected ? "all" : album.id)
                  }
                  className={`text-left rounded-2xl border p-4 transition-all cursor-pointer flex items-center gap-4 ${
                    isSelected
                      ? "border-[#1E88E5] bg-sky-50/70 shadow-sm"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    {album.cover_image_url ? (
                      <img
                        src={album.cover_image_url}
                        alt={album.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#1E88E5]">
                      {album.category} &bull; {album.year}
                    </span>
                    <h3 className="text-sm font-bold text-[#0F294A] truncate">
                      {album.title}
                    </h3>
                    {album.description && (
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {album.description}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase text-slate-500 mr-1">
            Kategori:
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#0F294A] text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#1E88E5] text-white"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="year-filter"
            className="text-xs font-bold uppercase text-slate-500"
          >
            Tahun:
          </label>
          <select
            id="year-filter"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="all">Semua Tahun</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Foto & Video */}
      {filteredItems.length === 0 ? (
        <Card className="p-12 text-center text-slate-500">
          Tidak ada dokumentasi untuk filter yang dipilih.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              className="group overflow-hidden flex flex-col hover:shadow-lg"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(item)}
                className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900 text-left cursor-pointer"
              >
                {item.media_type === "video" ? (
                  <div className="flex h-full w-full items-center justify-center bg-slate-800 text-white">
                    <Film className="h-12 w-12 text-[#F97316]" />
                  </div>
                ) : (
                  <img
                    src={item.media_url}
                    alt={item.caption}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <Badge
                  variant="blue"
                  className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs"
                >
                  {item.category}
                </Badge>
              </button>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <p className="text-sm font-medium text-slate-800 line-clamp-2">
                  {item.caption}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  {item.event_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#1E88E5]" />
                      {formatDateIndo(item.event_date)}
                    </span>
                  )}
                  {item.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                      {item.location}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xs"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl bg-slate-900 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Tutup lightbox"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="max-h-[75vh] w-full flex items-center justify-center bg-black">
              {lightboxItem.media_type === "video" ? (
                <video
                  src={lightboxItem.media_url}
                  controls
                  autoPlay
                  className="max-h-[75vh] w-full"
                />
              ) : (
                <img
                  src={lightboxItem.media_url}
                  alt={lightboxItem.caption}
                  className="max-h-[75vh] w-auto object-contain"
                />
              )}
            </div>

            <div className="p-5 text-white">
              <p className="text-sm sm:text-base font-medium">
                {lightboxItem.caption}
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-300">
                {lightboxItem.event_date && (
                  <span>Tanggal: {formatDateIndo(lightboxItem.event_date)}</span>
                )}
                {lightboxItem.location && (
                  <span>Lokasi: {lightboxItem.location}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
