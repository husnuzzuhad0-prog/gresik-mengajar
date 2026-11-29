"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import { formatWhatsAppLink } from "@/lib/utils";

export function FloatingWidgets({ whatsapp }: { whatsapp: string }) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Kembali ke atas"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0F294A] text-white shadow-lg hover:bg-[#1E88E5] transition-all cursor-pointer"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
      <a
        href={formatWhatsAppLink(
          whatsapp,
          "Halo Tim Gresik Mengajar! Saya ingin mendapatkan informasi lebih lanjut."
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp Gresik Mengajar"
        className="flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-emerald-600 hover:scale-105 transition-all"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">Hubungi WhatsApp</span>
      </a>
    </div>
  );
}
