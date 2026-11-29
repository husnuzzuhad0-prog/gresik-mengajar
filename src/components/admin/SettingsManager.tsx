"use client";

import React, { useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { WebsiteSettings } from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { Button, Card } from "@/components/ui/primitives";
import { MediaUploadField } from "@/components/admin/MediaUploadField";

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: WebsiteSettings;
}) {
  const [form, setForm] = useState<WebsiteSettings>(initialSettings);
  const [bannersText, setBannersText] = useState(
    (initialSettings.hero_banners || []).join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    const payload = {
      site_name: form.site_name,
      tagline: form.tagline,
      logo_url: form.logo_url || null,
      favicon_url: form.favicon_url || null,
      primary_color: form.primary_color,
      secondary_color: form.secondary_color,
      accent_color: form.accent_color,
      hero_title: form.hero_title,
      hero_subtitle: form.hero_subtitle,
      hero_banners: bannersText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      stats_volunteers: Number(form.stats_volunteers),
      stats_programs: Number(form.stats_programs),
      stats_activities: Number(form.stats_activities),
      stats_partners: Number(form.stats_partners),
      stats_beneficiaries: Number(form.stats_beneficiaries),
      is_demo_stats: Boolean(form.is_demo_stats),
      contact_address: form.contact_address,
      contact_email: form.contact_email,
      contact_whatsapp: form.contact_whatsapp,
      google_maps_embed: form.google_maps_embed || null,
      instagram_url: form.instagram_url || null,
      youtube_url: form.youtube_url || null,
      tiktok_url: form.tiktok_url || null,
      linkedin_url: form.linkedin_url || null,
      footer_description: form.footer_description,
      seo_title: form.seo_title,
      seo_description: form.seo_description,
      google_analytics_id: form.google_analytics_id || null,
    };

    const { error } = await adminCrud({
      table: "website_settings",
      action: form.id && form.id !== "demo-settings" ? "update" : "insert",
      id: form.id !== "demo-settings" ? form.id : undefined,
      payload,
    });

    setMsg(error ? error : "Pengaturan website berhasil disimpan.");
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Pengaturan Website
        </h1>
        <p className="text-sm text-slate-500">
          Atur identitas, logo, warna tema, banner beranda, statistik, kontak,
          media sosial, dan SEO website.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-medium text-[#0F294A]">
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F294A]">
            Identitas & Branding
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Nama Website
              </label>
              <input
                type="text"
                value={form.site_name}
                onChange={(e) =>
                  setForm({ ...form, site_name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Tagline Komunitas
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MediaUploadField
              label="Logo Website"
              value={form.logo_url || ""}
              onChange={(url) => setForm({ ...form, logo_url: url })}
              folder="branding"
            />
            <MediaUploadField
              label="Favicon Website"
              value={form.favicon_url || ""}
              onChange={(url) => setForm({ ...form, favicon_url: url })}
              folder="branding"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Warna Utama
              </label>
              <input
                type="color"
                value={form.primary_color}
                onChange={(e) =>
                  setForm({ ...form, primary_color: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-slate-200 cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Warna Sekunder
              </label>
              <input
                type="color"
                value={form.secondary_color}
                onChange={(e) =>
                  setForm({ ...form, secondary_color: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-slate-200 cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Warna Aksen
              </label>
              <input
                type="color"
                value={form.accent_color}
                onChange={(e) =>
                  setForm({ ...form, accent_color: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-slate-200 cursor-pointer"
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F294A]">
            Hero Beranda & Statistik Komunitas
          </h2>
          <input
            type="text"
            placeholder="Headline Hero"
            value={form.hero_title}
            onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
          <textarea
            rows={2}
            placeholder="Subjudul Hero"
            value={form.hero_subtitle}
            onChange={(e) =>
              setForm({ ...form, hero_subtitle: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              URL Gambar Slider Beranda (Satu URL per baris)
            </label>
            <textarea
              rows={3}
              value={bannersText}
              onChange={(e) => setBannersText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono outline-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Relawan
              </label>
              <input
                type="number"
                value={form.stats_volunteers}
                onChange={(e) =>
                  setForm({ ...form, stats_volunteers: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Program
              </label>
              <input
                type="number"
                value={form.stats_programs}
                onChange={(e) =>
                  setForm({ ...form, stats_programs: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Kegiatan
              </label>
              <input
                type="number"
                value={form.stats_activities}
                onChange={(e) =>
                  setForm({ ...form, stats_activities: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Mitra
              </label>
              <input
                type="number"
                value={form.stats_partners}
                onChange={(e) =>
                  setForm({ ...form, stats_partners: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Penerima Manfaat
              </label>
              <input
                type="number"
                value={form.stats_beneficiaries}
                onChange={(e) =>
                  setForm({
                    ...form,
                    stats_beneficiaries: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={form.is_demo_stats}
              onChange={(e) =>
                setForm({ ...form, is_demo_stats: e.target.checked })
              }
            />
            <span>
              Tandai statistik sebagai DATA DEMO (hapus centang jika sudah
              mengisi data riil)
            </span>
          </label>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F294A]">
            Kontak, Media Sosial & SEO
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Alamat Komunitas"
              value={form.contact_address}
              onChange={(e) =>
                setForm({ ...form, contact_address: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email Resmi"
              value={form.contact_email}
              onChange={(e) =>
                setForm({ ...form, contact_email: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Nomor WhatsApp (628xxx)"
              value={form.contact_whatsapp}
              onChange={(e) =>
                setForm({ ...form, contact_whatsapp: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="url"
              placeholder="URL Instagram"
              value={form.instagram_url || ""}
              onChange={(e) =>
                setForm({ ...form, instagram_url: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="url"
              placeholder="URL YouTube"
              value={form.youtube_url || ""}
              onChange={(e) =>
                setForm({ ...form, youtube_url: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="url"
              placeholder="URL LinkedIn"
              value={form.linkedin_url || ""}
              onChange={(e) =>
                setForm({ ...form, linkedin_url: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="SEO Title Default"
              value={form.seo_title}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Google Analytics ID (G-XXXXXXXXXX)"
              value={form.google_analytics_id || ""}
              onChange={(e) =>
                setForm({ ...form, google_analytics_id: e.target.value })
              }
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="SEO Meta Description"
            value={form.seo_description}
            onChange={(e) =>
              setForm({ ...form, seo_description: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Deskripsi Footer"
            value={form.footer_description}
            onChange={(e) =>
              setForm({ ...form, footer_description: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </Card>

        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Simpan Semua Pengaturan</span>
        </Button>
      </form>
    </div>
  );
}
