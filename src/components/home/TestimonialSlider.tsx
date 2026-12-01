"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import type { Testimonial } from "@/types/database";

export function TestimonialSlider({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (testimonials.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials.length, paused]);

  if (testimonials.length === 0) return null;

  const prev = () =>
    setActiveIndex(
      (i) => (i - 1 + testimonials.length) % testimonials.length
    );
  const next = () => setActiveIndex((i) => (i + 1) % testimonials.length);

  // Tampilkan 2 kartu di desktop jika jumlah >= 2, tetap interaktif berputar
  const visibleItems =
    testimonials.length >= 2
      ? [
          testimonials[activeIndex],
          testimonials[(activeIndex + 1) % testimonials.length],
        ]
      : [testimonials[activeIndex]];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {visibleItems.map((t, idx) => (
          <div
            key={`${t.id}-${idx}`}
            className="rounded-2xl bg-white/10 border border-white/15 p-6 sm:p-8 backdrop-blur-xs flex flex-col justify-between transition-all duration-300"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <Quote className="h-8 w-8 text-[#F97316]" />
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className={`h-4 w-4 ${
                        starIdx < (t.rating || 5)
                          ? "fill-[#F97316] text-[#F97316]"
                          : "text-white/25"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-slate-100 leading-relaxed italic">
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-3.5">
              {t.photo_url ? (
                <img
                  src={t.photo_url}
                  alt={t.name}
                  className="h-11 w-11 rounded-full object-cover border border-white/20 shrink-0"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1E88E5] text-sm font-extrabold text-white shrink-0">
                  {t.name.replace("[DEMO] ", "").charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="font-bold text-white truncate flex items-center gap-2">
                  <span>{t.name}</span>
                  {t.is_demo && (
                    <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                      DEMO
                    </span>
                  )}
                </div>
                <div className="text-xs text-sky-300 truncate">{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {testimonials.length > 1 && (
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {testimonials.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Testimoni ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? "w-7 bg-[#F97316]" : "w-2.5 bg-white/30"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Testimoni sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#F97316] transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Testimoni berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#F97316] transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
