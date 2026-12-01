"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Megaphone, X, ArrowRight } from "lucide-react";

export function AnnouncementBar({
  enabled,
  text,
  link,
}: {
  enabled?: boolean;
  text?: string;
  link?: string;
}) {
  const [dismissed, setDismissed] = useState(false);

  if (!enabled || !text || dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-[#F97316] to-[#ea580c] text-white text-xs sm:text-sm py-2 px-4 relative">
      <div className="mx-auto max-w-7xl flex items-center justify-center gap-2 pr-8 text-center">
        <Megaphone className="h-4 w-4 shrink-0" />
        <span className="font-semibold line-clamp-1">{text}</span>
        {link && (
          <Link
            href={link}
            className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold hover:bg-white/30 transition shrink-0"
          >
            <span>Lihat</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Tutup pengumuman"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
