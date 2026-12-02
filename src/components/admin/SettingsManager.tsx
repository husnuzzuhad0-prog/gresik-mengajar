"use client";

import React, { useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { FaqItem, WebsiteSettings } from "@/types/database";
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
  const [requirementsText, setRequirementsText] = useState(
    (initialSettings.volunteer_requirements || []).join("\n")
  );
  const [benefitsText, setBenefitsText] = useState(
    (initialSettings.volunteer_benefits || []).join("\n")
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(initialSettings.faqs || []);
  const [customTexts, setCustomTexts] = useState<Record<string, string>>(
    initialSettings.custom_texts || {
      programs_badge: "Program Unggulan",
      programs_title: "Aksi Nyata untuk Pendidikan Gresik",
      programs_subtitle:
        "Program kolaboratif yang dirancang untuk mendampingi siswa, guru, dan komunitas belajar di berbagai wilayah Kabupaten Gresik.",
      news_badge: "Berita & Artikel",
      news_title: "Kabar Terbaru dari Gresik Mengajar",
      gallery_badge: "Galeri Dokumentasi",
      gallery_title: "Jejak Langkah di Lapangan",
      testimonials_badge: "Suara Relawan & Mitra",
      testimonials_title: "Cerita & Testimoni Penggerak",
    }
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const addFaq = () => {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  };

  const updateFaq = (
    idx: number,
    field: "question" | "answer",
    value: string
  ) => {
    setFaqs((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeFaq = (idx: number) => {
    setFaqs((prev) => prev.filter((_, i) => i !== idx));
  };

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
      announcement_enabled: Boolean(form.announcement_enabled),
      announcement_text: form.announcement_text || "",
      announcement_link: form.announcement_link || "/relawan",
      collab_title: form.collab_title || "",
      collab_description: form.collab_description || "",
      volunteer_page_title: form.volunteer_page_title || "",
      volunteer_page_subtitle: form.volunteer_page_subtitle || "",
      volunteer_requirements: requirementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      volunteer_benefits: benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      partnership_page_title: form.partnership_page_title || "",
      partnership_page_subtitle: form.partnership_page_subtitle || "",
      faqs: faqs.filter((f) => f.question.trim() !== ""),
      cta_primary_text: form.cta_primary_text || "Kenali Kami",
      cta_secondary_text: form.cta_secondary_text || "Lihat Program",
      cta_volunteer_text:
        form.cta_volunteer_text || "Bergabung Menjadi Relawan",
      show_stats_section: form.show_stats_section ?? true,
      show_programs_section: form.show_programs_section ?? true,
      show_news_section: form.show_news_section ?? true,
      show_gallery_section: form.show_gallery_section ?? true,
      show_testimonials_section: form.show_testimonials_section ?? true,
      show_faq_section: form.show_faq_section ?? true,
      show_collab_section: form.show_collab_section ?? true,
      apk_enabled: form.apk_enabled ?? true,
      apk_download_url: form.apk_download_url || "",
      apk_version: form.apk_version || "1.0.0",
      apk_size: form.apk_size || "12 MB",
      apk_release_notes: form.apk_release_notes || "",
      custom_texts: customTexts,
    };

    const { error } = await adminCrud({
      table: "website_settings",
      action: form.id && form.id !== "demo-settings" ? "update" : "insert",
      id: form.id !== "demo-settings" ? form.id : undefined,
      payload,
    });

    setMsg(error ? error : "Seluruh pengaturan & konten website berhasil disimpan.");
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F294A]">
          Pengaturan Website & Konten Halaman
        </h1>
        <p className="text-sm text-slate-500">
          Atur identitas, banner pengumuman, teks beranda, halaman relawan,
          kemitraan, FAQ interaktif, kontak, dan SEO website.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-medium text-[#0F294A]">
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Banner Pengumuman Interaktif */}
        <Card className="p-6 space-y-4 border-orange-200/80 bg-orange-50/30">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-base font-bold text-[#0F294A]">
              Banner Pengumuman Atas (Interaktif)
            </h2>
            <label className="flex items-center gap-2 text-xs font-bold text-[#0F294A] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.announcement_enabled)}
                onChange={(e) =>
                  setForm({ ...form, announcement_enabled: e.target.checked })
                }
              />
              <span>Aktifkan Banner Pengumuman</span>
            </label>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              placeholder="Teks pengumuman singkat..."
              value={form.announcement_text || ""}
              onChange={(e) =>
                setForm({ ...form, announcement_text: e.target.value })
              }
              className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none"
            />
            <input
              type="text"
              placeholder="Tautan (misal: /relawan)"
              value={form.announcement_link || ""}
              onChange={(e) =>
                setForm({ ...form, announcement_link: e.target.value })
              }
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none"
            />
          </div>
        </Card>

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
            Hero Beranda, Statistik & Ajakan Kolaborasi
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

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Bagian Ajakan Kolaborasi (Beranda)
            </label>
            <input
              type="text"
              placeholder="Judul Ajakan Kolaborasi"
              value={form.collab_title || ""}
              onChange={(e) =>
                setForm({ ...form, collab_title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
            <textarea
              rows={2}
              placeholder="Deskripsi Ajakan Kolaborasi"
              value={form.collab_description || ""}
              onChange={(e) =>
                setForm({ ...form, collab_description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
        </Card>

        {/* Konten Halaman Relawan & Kemitraan */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F294A]">
            Konten Halaman Relawan & Kemitraan
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Judul Halaman Relawan
              </label>
              <input
                type="text"
                value={form.volunteer_page_title || ""}
                onChange={(e) =>
                  setForm({ ...form, volunteer_page_title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Subjudul Halaman Relawan
              </label>
              <input
                type="text"
                value={form.volunteer_page_subtitle || ""}
                onChange={(e) =>
                  setForm({ ...form, volunteer_page_subtitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Persyaratan Relawan (Satu poin per baris)
              </label>
              <textarea
                rows={4}
                value={requirementsText}
                onChange={(e) => setRequirementsText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Manfaat Menjadi Relawan (Satu poin per baris)
              </label>
              <textarea
                rows={4}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Judul Halaman Kemitraan
              </label>
              <input
                type="text"
                value={form.partnership_page_title || ""}
                onChange={(e) =>
                  setForm({ ...form, partnership_page_title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Subjudul Halaman Kemitraan
              </label>
              <input
                type="text"
                value={form.partnership_page_subtitle || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    partnership_page_subtitle: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </Card>

        {/* FAQ Interaktif */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F294A]">
                FAQ / Tanya Jawab Interaktif
              </h2>
              <p className="text-xs text-slate-500">
                Tampil sebagai akordeon interaktif di halaman Beranda & Relawan.
              </p>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={addFaq}>
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah FAQ</span>
            </Button>
          </div>
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Pertanyaan"
                  value={faq.question}
                  onChange={(e) => updateFaq(idx, "question", e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  className="rounded-lg border border-slate-200 bg-white p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                placeholder="Jawaban"
                value={faq.answer}
                onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none"
              />
            </div>
          ))}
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

          <input
            type="text"
            placeholder="URL Embed Google Maps (src iframe)"
            value={form.google_maps_embed || ""}
            onChange={(e) =>
              setForm({ ...form, google_maps_embed: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono"
          />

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

        {/* Kontrol Tampilan Beranda & Tombol CTA */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F294A]">
            Kontrol Tombol CTA &amp; Visibilitas Bagian Beranda
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tombol CTA 1 (Profil)
              </label>
              <input
                type="text"
                value={form.cta_primary_text || "Kenali Kami"}
                onChange={(e) =>
                  setForm({ ...form, cta_primary_text: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tombol CTA 2 (Program)
              </label>
              <input
                type="text"
                value={form.cta_secondary_text || "Lihat Program"}
                onChange={(e) =>
                  setForm({ ...form, cta_secondary_text: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tombol CTA 3 (Relawan)
              </label>
              <input
                type="text"
                value={form.cta_volunteer_text || "Bergabung Menjadi Relawan"}
                onChange={(e) =>
                  setForm({ ...form, cta_volunteer_text: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-semibold text-slate-700">
            {[
              { key: "show_stats_section", label: "Tampilkan Statistik" },
              { key: "show_programs_section", label: "Tampilkan Program" },
              { key: "show_news_section", label: "Tampilkan Berita" },
              { key: "show_gallery_section", label: "Tampilkan Dokumentasi" },
              {
                key: "show_testimonials_section",
                label: "Tampilkan Testimoni",
              },
              { key: "show_faq_section", label: "Tampilkan FAQ" },
              { key: "show_collab_section", label: "Tampilkan Ajakan Kolaborasi" },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={
                    (form[item.key as keyof WebsiteSettings] as boolean) ?? true
                  }
                  onChange={(e) =>
                    setForm({ ...form, [item.key]: e.target.checked })
                  }
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </Card>

        {/* Pengaturan Aplikasi Mobile / Download APK */}
        <Card className="p-6 space-y-4 border-sky-200 bg-sky-50/30">
          <h2 className="text-base font-bold text-[#0F294A]">
            Pengaturan Aplikasi Mobile &amp; Download APK (/download-apk)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Versi Aplikasi
              </label>
              <input
                type="text"
                value={form.apk_version || "1.0.0"}
                onChange={(e) =>
                  setForm({ ...form, apk_version: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Ukuran File
              </label>
              <input
                type="text"
                value={form.apk_size || "12 MB"}
                onChange={(e) => setForm({ ...form, apk_size: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
          <MediaUploadField
            label="File APK (.apk) — Upload atau tempel URL Google Drive / GitHub Releases"
            value={form.apk_download_url || ""}
            onChange={(url) => setForm({ ...form, apk_download_url: url })}
            folder="apk"
            accept=".apk,application/vnd.android.package-archive"
          />
          <textarea
            rows={2}
            placeholder="Catatan rilis aplikasi..."
            value={form.apk_release_notes || ""}
            onChange={(e) =>
              setForm({ ...form, apk_release_notes: e.target.value })
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
          />
        </Card>

        {/* Editor Diksi & Judul Bagian Website */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F294A]">
            Editor Diksi &amp; Judul Bagian Website
          </h2>
          <p className="text-xs text-slate-500">
            Ubah setiap judul, lencana, dan subjudul bagian pada website publik
            sesuai kebutuhan organisasi.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(customTexts).map(([key, val]) => (
              <div key={key}>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  {key.replace(/_/g, " ")}
                </label>
                <input
                  type="text"
                  value={val}
                  onChange={(e) =>
                    setCustomTexts((prev) => ({
                      ...prev,
                      [key]: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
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
