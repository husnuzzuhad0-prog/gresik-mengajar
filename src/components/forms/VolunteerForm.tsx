"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Loader2,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/primitives";

interface ExperienceInput {
  organization_name: string;
  position: string;
  period: string;
  description: string;
}

export function VolunteerForm() {
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [form, setForm] = useState({
    // 1. Identitas Pribadi
    full_name: "",
    birth_place: "",
    birth_date: "",
    gender: "Laki-laki",
    address: "",
    whatsapp: "",
    email: "",
    institution: "",
    // 2. Riwayat Pendidikan
    edu_level: "S1 / Mahasiswa",
    edu_institution: "",
    edu_major: "",
    edu_start_year: "",
    edu_end_year: "",
    // 4. Kompetensi dan Minat
    skills: "",
    interests: "",
    education_experience: "",
    social_experience: "",
    empowerment_experience: "",
    preferred_division: "Pendidikan & Kurikulum",
    // 5. Motivasi
    motivation_reason: "",
    motivation_contribution: "",
    motivation_experience: "",
    motivation_expectation: "",
    // 7. Akun Gresik Mengajar
    username: "",
    password: "",
    confirm_password: "",
    // 8. Persetujuan
    agreed_policy: false,
    agreed_ethics: false,
    agreed_data_accuracy: false,
    agreed_privacy: false,
    agreed_public_directory: false,
    website_hp: "",
  });

  const [experiences, setExperiences] = useState<ExperienceInput[]>([
    { organization_name: "", position: "", period: "", description: "" },
  ]);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [certFile, setCertFile] = useState<File | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setStatus({
        type: "error",
        message: "Foto formal harus berformat JPG, JPEG, atau PNG.",
      });
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setStatus({ type: "error", message: "Ukuran foto maksimal 3 MB." });
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const addExperience = () => {
    setExperiences((prev) => [
      ...prev,
      { organization_name: "", position: "", period: "", description: "" },
    ]);
  };

  const updateExperience = (
    idx: number,
    field: keyof ExperienceInput,
    value: string
  ) => {
    setExperiences((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const removeExperience = (idx: number) => {
    setExperiences((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (form.password !== form.confirm_password) {
      setStatus({
        type: "error",
        message: "Password dan Konfirmasi Password tidak cocok.",
      });
      return;
    }
    if (!photoFile) {
      setStatus({
        type: "error",
        message: "Foto formal terbaru wajib diunggah.",
      });
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append(
        "data",
        JSON.stringify({
          ...form,
          education: {
            level: form.edu_level,
            institution_name: form.edu_institution,
            major: form.edu_major,
            start_year: form.edu_start_year,
            end_year: form.edu_end_year,
          },
          experiences,
        })
      );
      fd.append("photo", photoFile);
      if (cvFile) fd.append("cv", cvFile);
      if (certFile) fd.append("certificate", certFile);

      const res = await fetch("/api/auth/register-volunteer", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: json.error || "Gagal mengirim pendaftaran.",
        });
      } else {
        setStatus({ type: "success", message: json.message });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Terjadi gangguan jaringan. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (status?.type === "success") {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 sm:p-8 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
        <h3 className="text-xl font-extrabold text-[#0F294A]">
          Pendaftaran Berhasil Dikirim!
        </h3>
        <p className="text-sm text-emerald-900 leading-relaxed">
          {status.message}
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl bg-[#0F294A] px-6 py-3 text-sm font-bold text-white hover:bg-[#1E88E5] transition"
          >
            Login Relawan untuk Pantau Status
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <input
        type="text"
        name="website_hp"
        value={form.website_hp}
        onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />

      {status && status.type === "error" && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 font-medium">
          {status.message}
        </div>
      )}

      {/* BAGIAN 1: IDENTITAS PRIBADI */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-[#0F294A] border-b border-slate-200 pb-2">
          1. Identitas Pribadi
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Asal Instansi / Kampus / Sekolah *
            </label>
            <input
              type="text"
              required
              value={form.institution}
              onChange={(e) =>
                setForm({ ...form, institution: e.target.value })
              }
              placeholder="Contoh: Universitas Airlangga / SMAN 1 Gresik"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#1E88E5]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Tempat Lahir *
            </label>
            <input
              type="text"
              required
              value={form.birth_place}
              onChange={(e) =>
                setForm({ ...form, birth_place: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Tanggal Lahir *
              </label>
              <input
                type="date"
                required
                value={form.birth_date}
                onChange={(e) =>
                  setForm({ ...form, birth_date: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Jenis Kelamin *
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Nomor WhatsApp Aktif *
            </label>
            <input
              type="tel"
              required
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="0812xxxxxxxx"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Email Aktif *
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
            Alamat Domisili Lengkap *
          </label>
          <textarea
            required
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kabupaten Gresik"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
        </div>
      </div>

      {/* BAGIAN 2: RIWAYAT PENDIDIKAN */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-[#0F294A] border-b border-slate-200 pb-2">
          2. Riwayat Pendidikan Terakhir
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Jenjang *
            </label>
            <select
              value={form.edu_level}
              onChange={(e) => setForm({ ...form, edu_level: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
            >
              <option value="SMA / SMK / MA">SMA / SMK / MA</option>
              <option value="D3 / D4">D3 / D4</option>
              <option value="S1 / Mahasiswa">S1 / Mahasiswa</option>
              <option value="S2 / S3">S2 / S3</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Nama Institusi *
            </label>
            <input
              type="text"
              required
              value={form.edu_institution}
              onChange={(e) =>
                setForm({ ...form, edu_institution: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Program Studi / Jurusan
            </label>
            <input
              type="text"
              value={form.edu_major}
              onChange={(e) => setForm({ ...form, edu_major: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:w-1/2">
          <input
            type="text"
            placeholder="Tahun Masuk (misal: 2022)"
            value={form.edu_start_year}
            onChange={(e) =>
              setForm({ ...form, edu_start_year: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
          <input
            type="text"
            placeholder="Tahun Lulus / Sekarang"
            value={form.edu_end_year}
            onChange={(e) => setForm({ ...form, edu_end_year: e.target.value })}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
        </div>
      </div>

      {/* BAGIAN 3: PENGALAMAN ORGANISASI */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h3 className="text-base font-extrabold text-[#0F294A]">
            3. Pengalaman Organisasi
          </h3>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addExperience}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah Pengalaman</span>
          </Button>
        </div>
        {experiences.map((exp, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Nama Organisasi"
                value={exp.organization_name}
                onChange={(e) =>
                  updateExperience(idx, "organization_name", e.target.value)
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Jabatan / Posisi"
                value={exp.position}
                onChange={(e) =>
                  updateExperience(idx, "position", e.target.value)
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Periode (2023–2025)"
                  value={exp.period}
                  onChange={(e) =>
                    updateExperience(idx, "period", e.target.value)
                  }
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                />
                {experiences.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeExperience(idx)}
                    className="rounded-xl border border-slate-200 bg-white p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
            <input
              type="text"
              placeholder="Deskripsi singkat pengalaman..."
              value={exp.description}
              onChange={(e) =>
                updateExperience(idx, "description", e.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            />
          </div>
        ))}
      </div>

      {/* BAGIAN 4: KOMPETENSI & MINAT */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-[#0F294A] border-b border-slate-200 pb-2">
          4. Kompetensi dan Minat
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Keahlian yang Dimiliki *
            </label>
            <input
              type="text"
              required
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Mengajar, Desain Grafis, Fotografi, Public Speaking..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Bidang Kontribusi yang Diinginkan *
            </label>
            <select
              value={form.preferred_division}
              onChange={(e) =>
                setForm({ ...form, preferred_division: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
            >
              <option value="Pendidikan & Kurikulum">
                Pendidikan &amp; Kurikulum
              </option>
              <option value="Kerelawanan & SDM">Kerelawanan &amp; SDM</option>
              <option value="Media, Dokumentasi & Publikasi">
                Media, Dokumentasi &amp; Publikasi
              </option>
              <option value="Kemitraan & Pengabdian Sosial">
                Kemitraan &amp; Pengabdian Sosial
              </option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Pengalaman Pendidikan (jika ada)"
            value={form.education_experience}
            onChange={(e) =>
              setForm({ ...form, education_experience: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
          <input
            type="text"
            placeholder="Pengalaman Sosial (jika ada)"
            value={form.social_experience}
            onChange={(e) =>
              setForm({ ...form, social_experience: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
          <input
            type="text"
            placeholder="Pengalaman Pemberdayaan Masyarakat"
            value={form.empowerment_experience}
            onChange={(e) =>
              setForm({ ...form, empowerment_experience: e.target.value })
            }
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
          />
        </div>
      </div>

      {/* BAGIAN 5: MOTIVASI PENDAFTARAN */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-[#0F294A] border-b border-slate-200 pb-2">
          5. Motivasi Pendaftaran
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              1. Apa alasan Anda mendaftar sebagai relawan Gresik Mengajar? *
            </label>
            <textarea
              required
              rows={3}
              value={form.motivation_reason}
              onChange={(e) =>
                setForm({ ...form, motivation_reason: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              2. Apa kontribusi yang ingin Anda berikan? *
            </label>
            <textarea
              required
              rows={3}
              value={form.motivation_contribution}
              onChange={(e) =>
                setForm({ ...form, motivation_contribution: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              3. Pengalaman apa yang relevan dengan kegiatan komunitas? *
            </label>
            <textarea
              required
              rows={3}
              value={form.motivation_experience}
              onChange={(e) =>
                setForm({ ...form, motivation_experience: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              4. Apa harapan Anda setelah bergabung? *
            </label>
            <textarea
              required
              rows={3}
              value={form.motivation_expectation}
              onChange={(e) =>
                setForm({ ...form, motivation_expectation: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
        </div>
      </div>

      {/* BAGIAN 6: UNGGAH DOKUMEN */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-[#0F294A] border-b border-slate-200 pb-2">
          6. Unggah Dokumen
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
              <ImageIcon className="h-4 w-4 text-[#F97316]" />
              <span>Foto Formal Terbaru (JPG/PNG) *</span>
            </label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              required
              onChange={handlePhotoChange}
              className="w-full text-xs text-slate-600"
            />
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview Foto Formal"
                className="h-28 w-24 rounded-xl object-cover border border-slate-200"
              />
            )}
          </div>
          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
              <FileText className="h-4 w-4 text-[#1E88E5]" />
              <span>CV (PDF, Opsional)</span>
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setCvFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600"
            />
            {cvFile && (
              <p className="text-[11px] text-emerald-700 font-semibold truncate">
                ✓ {cvFile.name}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#0F294A]">
              <FileText className="h-4 w-4 text-emerald-600" />
              <span>Sertifikat Kompetensi (PDF, Opsional)</span>
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setCertFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600"
            />
            {certFile && (
              <p className="text-[11px] text-emerald-700 font-semibold truncate">
                ✓ {certFile.name}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* BAGIAN 7: PEMBUATAN AKUN RESMI GRESIK MENGAJAR */}
      <div className="space-y-4 rounded-2xl bg-sky-50/60 border border-sky-200 p-5">
        <h3 className="text-base font-extrabold text-[#0F294A]">
          7. Pembuatan Akun Resmi Gresik Mengajar
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Username Unik *
            </label>
            <input
              type="text"
              required
              minLength={4}
              value={form.username}
              onChange={(e) =>
                setForm({
                  ...form,
                  username: e.target.value.toLowerCase().replace(/\s+/g, ""),
                })
              }
              placeholder="contoh: ahmad_gresik"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Password (min. 6 karakter) *
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Konfirmasi Password *
            </label>
            <input
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              value={form.confirm_password}
              onChange={(e) =>
                setForm({ ...form, confirm_password: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
            />
          </div>
        </div>
      </div>

      {/* BAGIAN 8: PERNYATAAN PERSETUJUAN */}
      <div className="space-y-3 rounded-2xl border border-slate-200 p-5 text-xs text-slate-700">
        <h3 className="text-sm font-extrabold text-[#0F294A] mb-2">
          8. Pernyataan Persetujuan
        </h3>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.agreed_policy}
            onChange={(e) =>
              setForm({ ...form, agreed_policy: e.target.checked })
            }
            className="mt-0.5"
          />
          <span>
            Saya bersedia mengikuti kebijakan, tata tertib, dan berpartisipasi
            dalam kegiatan Gresik Mengajar sesuai kemampuan serta menjaga nama
            baik komunitas. *
          </span>
        </label>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.agreed_ethics}
            onChange={(e) =>
              setForm({ ...form, agreed_ethics: e.target.checked })
            }
            className="mt-0.5"
          />
          <span>
            Saya bersedia menjaga etika komunikasi dan kerahasiaan informasi
            internal organisasi. *
          </span>
        </label>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.agreed_data_accuracy}
            onChange={(e) =>
              setForm({ ...form, agreed_data_accuracy: e.target.checked })
            }
            className="mt-0.5"
          />
          <span>
            Saya menyatakan seluruh data yang saya berikan adalah benar dan
            dapat dipertanggungjawabkan. *
          </span>
        </label>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.agreed_privacy}
            onChange={(e) =>
              setForm({ ...form, agreed_privacy: e.target.checked })
            }
            className="mt-0.5"
          />
          <span>
            Saya menyetujui kebijakan pengelolaan data pribadi dan ketentuan
            penggunaan akun Gresik Mengajar. *
          </span>
        </label>
        <label className="flex items-start gap-2.5 cursor-pointer pt-2 border-t border-slate-100 text-[#0F294A] font-semibold">
          <input
            type="checkbox"
            checked={form.agreed_public_directory}
            onChange={(e) =>
              setForm({ ...form, agreed_public_directory: e.target.checked })
            }
            className="mt-0.5"
          />
          <span>
            (Persetujuan Publikasi Terpisah) Saya mengizinkan foto formal, nama
            lengkap, dan ID Relawan saya ditampilkan pada Direktori Publik
            Relawan Gresik Mengajar setelah akun saya diaktifkan.
          </span>
        </label>
      </div>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        disabled={loading}
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Memproses Pendaftaran &amp; Akun...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>Daftar &amp; Buat Akun Gresik Mengajar</span>
          </>
        )}
      </Button>
    </form>
  );
}
