"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, MessageSquareQuote, Send } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export function VolunteerTestimonialBox() {
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quote.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/portal/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_testimonial",
          payload: { quote: quote.trim(), rating },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal mengirim testimoni.");
      } else {
        setDone(true);
        setQuote("");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 space-y-4">
      <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F294A]">
        <MessageSquareQuote className="h-5 w-5 text-[#F97316]" />
        <span>Kirim Testimoni Suara Relawan</span>
      </h2>
      <p className="text-xs text-slate-500">
        Bagikan kesan dan pengalaman Anda selama mengabdi bersama Gresik
        Mengajar untuk ditampilkan di halaman Beranda.
      </p>

      {done ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            Terima kasih! Testimoni Anda telah tersimpan dan tampil di slider
            Suara Relawan.
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {error}
            </div>
          )}
          <textarea
            required
            rows={3}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Tuliskan cerita atau kesan berkesan Anda sebagai relawan..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
          />
          <div className="flex items-center justify-between gap-3">
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              {[5, 4, 3].map((r) => (
                <option key={r} value={r}>
                  {r} Bintang
                </option>
              ))}
            </select>
            <Button type="submit" variant="accent" size="sm" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Kirim Testimoni</span>
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
