"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  FolderOpen,
  LayoutDashboard,
  Link2,
  Loader2,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import type {
  GalleryItem,
  SocialAccount,
  SocialAccountStatus,
  SocialPlatform,
  SocialPost,
  SocialPostStatus,
  StaffRole,
} from "@/types/database";
import { adminCrud } from "@/lib/admin-api";
import { formatDateIndo } from "@/lib/utils";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { MediaUploadField } from "@/components/admin/MediaUploadField";

type SmmsTab =
  | "dashboard"
  | "studio"
  | "ai"
  | "calendar"
  | "library"
  | "approval"
  | "accounts";

const PLATFORM_META: Record<
  SocialPlatform,
  { label: string; color: string; bg: string }
> = {
  tiktok: { label: "TikTok", color: "text-slate-900", bg: "bg-slate-100" },
  instagram: {
    label: "Instagram",
    color: "text-pink-700",
    bg: "bg-pink-50",
  },
  facebook: {
    label: "Facebook",
    color: "text-blue-700",
    bg: "bg-blue-50",
  },
  youtube: { label: "YouTube", color: "text-red-700", bg: "bg-red-50" },
};

export function SmmsManager({
  initialAccounts,
  initialPosts,
  initialMedia,
  userEmail,
  userRole,
}: {
  initialAccounts: SocialAccount[];
  initialPosts: SocialPost[];
  initialMedia: GalleryItem[];
  userEmail: string;
  userRole: StaffRole;
}) {
  const isSuperAdmin = userRole === "super_admin";
  const [activeTab, setActiveTab] = useState<SmmsTab>("dashboard");
  const [accounts, setAccounts] = useState<SocialAccount[]>(initialAccounts);
  const [posts, setPosts] = useState<SocialPost[]>(initialPosts);
  const [mediaItems, setMediaItems] = useState<GalleryItem[]>(initialMedia);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Content Studio State
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState<{
    title: string;
    caption: string;
    hashtags: string;
    media_url: string;
    media_type: "image" | "video" | "carousel";
    platforms: SocialPlatform[];
    scheduled_at: string;
    status: SocialPostStatus;
  }>({
    title: "",
    caption: "",
    hashtags: "#GresikMengajar #PendidikanGresik",
    media_url: "",
    media_type: "image",
    platforms: ["instagram", "tiktok"],
    scheduled_at: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    status: isSuperAdmin ? "scheduled" : "pending_approval",
  });
  const [savingPost, setSavingPost] = useState(false);

  // AI Generator State
  const [aiTopic, setAiTopic] = useState("");
  const [aiTone, setAiTone] = useState("Inspiratif");
  const [aiPlatforms, setAiPlatforms] = useState<SocialPlatform[]>([
    "instagram",
    "tiktok",
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    title: string;
    caption: string;
    hashtags: string;
    ideas: string[];
  } | null>(null);

  // Accounts Form State
  const [editingAccount, setEditingAccount] =
    useState<Partial<SocialAccount> | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [uploadingLibrary, setUploadingLibrary] = useState(false);

  const togglePlatform = (
    list: SocialPlatform[],
    setter: (v: SocialPlatform[]) => void,
    p: SocialPlatform
  ) => {
    setter(list.includes(p) ? list.filter((x) => x !== p) : [...list, p]);
  };

  const resetStudio = () => {
    setEditingPostId(null);
    setPostForm({
      title: "",
      caption: "",
      hashtags: "#GresikMengajar #PendidikanGresik",
      media_url: "",
      media_type: "image",
      platforms: ["instagram", "tiktok"],
      scheduled_at: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
      status: isSuperAdmin ? "scheduled" : "pending_approval",
    });
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (postForm.platforms.length === 0) {
      setFeedback({
        type: "error",
        text: "Pilih minimal 1 platform target (TikTok/Instagram/Facebook/YouTube).",
      });
      return;
    }

    setSavingPost(true);
    setFeedback(null);

    const payload = {
      title: postForm.title.trim(),
      caption: postForm.caption.trim(),
      hashtags: postForm.hashtags.trim(),
      media_urls: postForm.media_url ? [postForm.media_url] : [],
      media_type: postForm.media_type,
      platforms: postForm.platforms,
      scheduled_at: postForm.scheduled_at
        ? new Date(postForm.scheduled_at).toISOString()
        : null,
      status: isSuperAdmin
        ? postForm.status
        : postForm.status === "draft"
        ? "draft"
        : "pending_approval",
      created_by_email: userEmail,
    };

    if (editingPostId) {
      const { data, error } = await adminCrud<SocialPost>({
        table: "social_posts",
        action: "update",
        id: editingPostId,
        payload,
      });
      if (error) {
        setFeedback({ type: "error", text: error });
      } else if (data) {
        setPosts((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        setFeedback({
          type: "success",
          text: "Konten media sosial berhasil diperbarui.",
        });
        resetStudio();
      }
    } else {
      const { data, error } = await adminCrud<SocialPost>({
        table: "social_posts",
        action: "insert",
        payload,
      });
      if (error) {
        setFeedback({ type: "error", text: error });
      } else if (data) {
        setPosts((prev) => [data, ...prev]);
        setFeedback({
          type: "success",
          text: isSuperAdmin
            ? "Konten berhasil dijadwalkan di SMMS."
            : "Konten berhasil diajukan untuk persetujuan (Approval) Super Admin.",
        });
        resetStudio();
      }
    }
    setSavingPost(false);
  };

  const handleGenerateAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/smms/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: aiTopic,
          tone: aiTone,
          platforms: aiPlatforms,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: json.error || "Gagal generate AI." });
      } else {
        setAiResult(json);
      }
    } catch {
      setFeedback({ type: "error", text: "Gangguan jaringan." });
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiToStudio = () => {
    if (!aiResult) return;
    setPostForm((prev) => ({
      ...prev,
      title: aiResult.title,
      caption: aiResult.caption,
      hashtags: aiResult.hashtags,
      platforms: aiPlatforms.length > 0 ? aiPlatforms : prev.platforms,
    }));
    setActiveTab("studio");
    setFeedback({
      type: "success",
      text: "Hasil AI Content Generator berhasil dimuat ke Content Studio.",
    });
  };

  const handleApprove = async (
    post: SocialPost,
    nextStatus: "approved" | "scheduled" | "draft"
  ) => {
    const { data, error } = await adminCrud<SocialPost>({
      table: "social_posts",
      action: "update",
      id: post.id,
      payload: {
        status: nextStatus,
        approved_by_email: userEmail,
      },
    });
    if (!error && data) {
      setPosts((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      setFeedback({
        type: "success",
        text: `Status konten "${post.title}" diubah menjadi ${nextStatus}.`,
      });
    } else if (error) {
      setFeedback({ type: "error", text: error });
    }
  };

  const handleAutoPublish = async (postId: string) => {
    setPublishingId(postId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/smms/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: json.error || "Gagal menjalankan Auto Publish.",
        });
      } else if (json.data) {
        setPosts((prev) =>
          prev.map((p) => (p.id === json.data.id ? json.data : p))
        );
        setFeedback({
          type: "success",
          text: "Auto Publish berhasil dijalankan dan status konten diperbarui menjadi Published.",
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal terhubung ke server." });
    } finally {
      setPublishingId(null);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!window.confirm("Hapus konten SMMS ini?")) return;
    const { error } = await adminCrud({
      table: "social_posts",
      action: "delete",
      id,
    });
    if (!error) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    const payload = {
      platform: editingAccount.platform || "instagram",
      account_name: (editingAccount.account_name || "").trim(),
      account_handle: (editingAccount.account_handle || "").trim(),
      account_email: editingAccount.account_email || null,
      status: (editingAccount.status || "connected") as SocialAccountStatus,
      webhook_url: editingAccount.webhook_url || null,
      followers_count: Number(editingAccount.followers_count || 0),
      notes: editingAccount.notes || null,
    };

    if (editingAccount.id) {
      const { data, error } = await adminCrud<SocialAccount>({
        table: "social_accounts",
        action: "update",
        id: editingAccount.id,
        payload,
      });
      if (!error && data) {
        setAccounts((prev) => prev.map((a) => (a.id === data.id ? data : a)));
        setEditingAccount(null);
        setFeedback({ type: "success", text: "Akun platform diperbarui." });
      } else if (error) {
        setFeedback({ type: "error", text: error });
      }
    } else {
      const { data, error } = await adminCrud<SocialAccount>({
        table: "social_accounts",
        action: "insert",
        payload,
      });
      if (!error && data) {
        setAccounts((prev) => [...prev, data]);
        setEditingAccount(null);
        setFeedback({ type: "success", text: "Akun platform ditambahkan." });
      } else if (error) {
        setFeedback({ type: "error", text: error });
      }
    }
  };

  const handleLibraryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLibrary(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "smms");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (res.ok && json.url) {
        const fakeItem: GalleryItem = {
          id: `smms-${Date.now()}`,
          album_id: null,
          media_type: file.type.startsWith("video") ? "video" : "photo",
          media_url: json.url,
          caption: file.name,
          event_date: new Date().toISOString().slice(0, 10),
          location: "Media Library SMMS",
          category: "SMMS",
          year: new Date().getFullYear(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setMediaItems((prev) => [fakeItem, ...prev]);
        setFeedback({
          type: "success",
          text: "Media berhasil diunggah ke Media Library.",
        });
      }
    } finally {
      setUploadingLibrary(false);
      e.target.value = "";
    }
  };

  const analytics = useMemo(() => {
    const totalReach = posts.reduce((acc, p) => acc + (p.reach_count || 0), 0);
    const totalLikes = posts.reduce((acc, p) => acc + (p.likes_count || 0), 0);
    const totalComments = posts.reduce(
      (acc, p) => acc + (p.comments_count || 0),
      0
    );
    const totalShares = posts.reduce(
      (acc, p) => acc + (p.shares_count || 0),
      0
    );
    const pendingCount = posts.filter(
      (p) => p.status === "pending_approval"
    ).length;
    const scheduledCount = posts.filter((p) => p.status === "scheduled").length;
    const publishedCount = posts.filter((p) => p.status === "published").length;

    return {
      totalReach,
      totalLikes,
      totalComments,
      totalShares,
      pendingCount,
      scheduledCount,
      publishedCount,
    };
  }, [posts]);

  const TABS: Array<{
    id: SmmsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "dashboard", label: "Dashboard & Analytics", icon: LayoutDashboard },
    { id: "studio", label: "Content Studio", icon: Edit3 },
    { id: "ai", label: "AI Generator", icon: Sparkles },
    { id: "calendar", label: "Content Calendar", icon: Calendar },
    { id: "library", label: "Media Library", icon: FolderOpen },
    {
      id: "approval",
      label: "Approval & Auto Publish",
      icon: CheckCircle2,
      badge: analytics.pendingCount || undefined,
    },
    { id: "accounts", label: "Akun Multi-Platform", icon: Link2 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F294A]">
            Social Media Management System (SMMS)
          </h1>
          <p className="text-sm text-slate-500">
            Buat satu konten, jadwalkan publikasi, kelola persetujuan admin,
            dan hubungkan TikTok, Instagram, Facebook, serta YouTube.
          </p>
        </div>
        <Button
          variant="accent"
          onClick={() => {
            resetStudio();
            setActiveTab("studio");
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Buat Konten Baru</span>
        </Button>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-[#0F294A] text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
              {t.badge ? (
                <span className="rounded-full bg-[#F97316] px-1.5 py-0.5 text-[10px] text-white">
                  {t.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: DASHBOARD & ANALYTICS */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card className="p-5">
              <div className="text-xs font-bold uppercase text-slate-400">
                Total Konten
              </div>
              <div className="mt-2 text-3xl font-extrabold text-[#0F294A]">
                {posts.length}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {analytics.publishedCount} Terbit &bull;{" "}
                {analytics.scheduledCount} Terjadwal
              </div>
            </Card>
            <Card className="p-5">
              <div className="text-xs font-bold uppercase text-slate-400">
                Menunggu Approval
              </div>
              <div className="mt-2 text-3xl font-extrabold text-[#F97316]">
                {analytics.pendingCount}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Perlu persetujuan admin
              </div>
            </Card>
            <Card className="p-5">
              <div className="text-xs font-bold uppercase text-slate-400">
                Total Jangkauan (Reach)
              </div>
              <div className="mt-2 text-3xl font-extrabold text-[#1E88E5]">
                {analytics.totalReach.toLocaleString("id-ID")}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Akumulasi seluruh platform
              </div>
            </Card>
            <Card className="p-5">
              <div className="text-xs font-bold uppercase text-slate-400">
                Total Interaksi
              </div>
              <div className="mt-2 text-3xl font-extrabold text-emerald-600">
                {(
                  analytics.totalLikes +
                  analytics.totalComments +
                  analytics.totalShares
                ).toLocaleString("id-ID")}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Like, komentar &amp; bagikan
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {(["tiktok", "instagram", "facebook", "youtube"] as SocialPlatform[]).map(
              (pl) => {
                const meta = PLATFORM_META[pl];
                const acc = accounts.find((a) => a.platform === pl);
                const count = posts.filter((p) =>
                  (p.platforms || []).includes(pl)
                ).length;
                return (
                  <Card key={pl} className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${meta.bg} ${meta.color}`}
                      >
                        {meta.label}
                      </span>
                      <Badge
                        variant={
                          acc?.status === "connected" ? "green" : "orange"
                        }
                      >
                        {acc?.status === "connected"
                          ? "Terhubung"
                          : "Perlu OAuth/Webhook"}
                      </Badge>
                    </div>
                    <div className="text-sm font-bold text-[#0F294A] truncate">
                      {acc?.account_handle || "@gresikmengajar"}
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                      <BarChart3 className="h-3.5 w-3.5 text-[#1E88E5]" />
                      <span>{count} konten ditargetkan</span>
                    </div>
                  </Card>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CONTENT STUDIO */}
      {activeTab === "studio" && (
        <Card className="p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-[#0F294A] mb-5">
            {editingPostId
              ? "Edit Konten Multi-Platform"
              : "Content Studio — Buat 1 Konten untuk Banyak Platform"}
          </h2>

          <form onSubmit={handleSavePost} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-2">
                Pilih Platform Target *
              </label>
              <div className="flex flex-wrap gap-2.5">
                {(
                  ["tiktok", "instagram", "facebook", "youtube"] as SocialPlatform[]
                ).map((pl) => {
                  const selected = postForm.platforms.includes(pl);
                  const meta = PLATFORM_META[pl];
                  return (
                    <button
                      key={pl}
                      type="button"
                      onClick={() =>
                        togglePlatform(
                          postForm.platforms,
                          (v) => setPostForm({ ...postForm, platforms: v }),
                          pl
                        )
                      }
                      className={`rounded-xl px-4 py-2 text-xs font-bold border transition cursor-pointer ${
                        selected
                          ? "bg-[#0F294A] text-white border-[#0F294A]"
                          : `${meta.bg} ${meta.color} border-slate-200`
                      }`}
                    >
                      {selected ? "✓ " : "+ "}
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Judul / Tema Konten *
                </label>
                <input
                  type="text"
                  required
                  value={postForm.title}
                  onChange={(e) =>
                    setPostForm({ ...postForm, title: e.target.value })
                  }
                  placeholder="Contoh: Dokumentasi Kelas Inspirasi Gresik"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Tipe Media
                </label>
                <select
                  value={postForm.media_type}
                  onChange={(e) =>
                    setPostForm({
                      ...postForm,
                      media_type: e.target.value as
                        | "image"
                        | "video"
                        | "carousel",
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="image">Foto / Poster</option>
                  <option value="video">Video (TikTok / Reels / Shorts)</option>
                  <option value="carousel">Carousel / Slide</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Caption Konten *
              </label>
              <textarea
                required
                rows={5}
                value={postForm.caption}
                onChange={(e) =>
                  setPostForm({ ...postForm, caption: e.target.value })
                }
                placeholder="Tulis caption atau gunakan AI Generator..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Hashtags
              </label>
              <input
                type="text"
                value={postForm.hashtags}
                onChange={(e) =>
                  setPostForm({ ...postForm, hashtags: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
              />
            </div>

            <MediaUploadField
              label="Media (Foto / Video) — Upload atau pilih dari Media Library"
              value={postForm.media_url}
              onChange={(url) => setPostForm({ ...postForm, media_url: url })}
              folder="smms"
              accept="image/*,video/*"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Jadwal Publikasi
                </label>
                <input
                  type="datetime-local"
                  value={postForm.scheduled_at}
                  onChange={(e) =>
                    setPostForm({ ...postForm, scheduled_at: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Status Pengajuan
                </label>
                <select
                  value={postForm.status}
                  onChange={(e) =>
                    setPostForm({
                      ...postForm,
                      status: e.target.value as SocialPostStatus,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="draft">Simpan sebagai Draft</option>
                  <option value="pending_approval">
                    Ajukan Approval Super Admin
                  </option>
                  {isSuperAdmin && (
                    <>
                      <option value="approved">Disetujui (Approved)</option>
                      <option value="scheduled">
                        Jadwalkan Auto Publish (Scheduled)
                      </option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              {editingPostId && (
                <Button type="button" variant="outline" onClick={resetStudio}>
                  Batal Edit
                </Button>
              )}
              <Button type="submit" variant="primary" disabled={savingPost}>
                {savingPost ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>
                  {editingPostId ? "Simpan Perubahan" : "Simpan & Proses Konten"}
                </span>
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* TAB 3: AI CONTENT GENERATOR */}
      {activeTab === "ai" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F294A] mb-4">
              <Sparkles className="h-5 w-5 text-[#F97316]" />
              <span>AI Content Generator</span>
            </h2>
            <form onSubmit={handleGenerateAi} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Topik / Ide Kegiatan *
                </label>
                <textarea
                  required
                  rows={3}
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="Contoh: Pembukaan Relawan Batch 5 untuk mengajar literasi di pesisir Gresik"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Gaya Bahasa (Tone)
                </label>
                <select
                  value={aiTone}
                  onChange={(e) => setAiTone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none"
                >
                  <option value="Inspiratif">Inspiratif &amp; Menggugah</option>
                  <option value="Edukatif">Edukatif &amp; Informatif</option>
                  <option value="Santai">Santai &amp; Ramah Anak Muda</option>
                  <option value="Formal">Formal &amp; Kelembagaan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                  Target Platform
                </label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "tiktok",
                      "instagram",
                      "facebook",
                      "youtube",
                    ] as SocialPlatform[]
                  ).map((pl) => {
                    const active = aiPlatforms.includes(pl);
                    return (
                      <button
                        key={pl}
                        type="button"
                        onClick={() =>
                          togglePlatform(aiPlatforms, setAiPlatforms, pl)
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                          active
                            ? "bg-[#1E88E5] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {PLATFORM_META[pl].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                type="submit"
                variant="accent"
                disabled={aiLoading}
                className="w-full"
              >
                {aiLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>Generate Caption &amp; Ide Konten</span>
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7 p-6">
            <h3 className="text-base font-extrabold text-[#0F294A] mb-4">
              Hasil Generator
            </h3>
            {!aiResult ? (
              <p className="text-sm text-slate-500 py-12 text-center">
                Masukkan topik di sebelah kiri lalu klik Generate untuk
                mendapatkan draf caption, hashtag, dan ide visual.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Judul
                  </div>
                  <div className="font-bold text-[#0F294A]">
                    {aiResult.title}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Caption
                  </div>
                  <div className="mt-1 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-line border border-slate-200">
                    {aiResult.caption}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Hashtags
                  </div>
                  <div className="text-xs font-semibold text-[#1E88E5] mt-1">
                    {aiResult.hashtags}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase text-slate-400">
                    Ide Konten Visual
                  </div>
                  <ul className="mt-1 list-disc pl-5 text-xs text-slate-600 space-y-1">
                    {aiResult.ideas.map((idea, i) => (
                      <li key={i}>{idea}</li>
                    ))}
                  </ul>
                </div>
                <Button onClick={applyAiToStudio} variant="primary">
                  Gunakan di Content Studio &rarr;
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 4: CONTENT CALENDAR */}
      {activeTab === "calendar" && (
        <Card className="p-6">
          <h2 className="text-lg font-extrabold text-[#0F294A] mb-4">
            Content Calendar &amp; Jadwal Publikasi
          </h2>
          {posts.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Belum ada jadwal konten. Buat konten pertama di Content Studio.
            </p>
          ) : (
            <div className="space-y-3">
              {[...posts]
                .sort(
                  (a, b) =>
                    new Date(a.scheduled_at || a.created_at).getTime() -
                    new Date(b.scheduled_at || b.created_at).getTime()
                )
                .map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4 hover:bg-slate-50/70"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E88E5]">
                          <Clock className="h-3.5 w-3.5" />
                          {p.scheduled_at
                            ? new Date(p.scheduled_at).toLocaleString("id-ID")
                            : formatDateIndo(p.created_at)}
                        </span>
                        <Badge
                          variant={
                            p.status === "published"
                              ? "green"
                              : p.status === "pending_approval"
                              ? "orange"
                              : "blue"
                          }
                        >
                          {p.status}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-[#0F294A]">{p.title}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {(p.platforms || []).map((pl) => (
                          <span
                            key={pl}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${PLATFORM_META[pl]?.bg} ${PLATFORM_META[pl]?.color}`}
                          >
                            {PLATFORM_META[pl]?.label || pl}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPostId(p.id);
                          setPostForm({
                            title: p.title,
                            caption: p.caption,
                            hashtags: p.hashtags,
                            media_url: p.media_urls?.[0] || "",
                            media_type: p.media_type,
                            platforms: p.platforms,
                            scheduled_at: p.scheduled_at
                              ? new Date(p.scheduled_at)
                                  .toISOString()
                                  .slice(0, 16)
                              : "",
                            status: p.status,
                          });
                          setActiveTab("studio");
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#1E88E5] hover:bg-sky-50 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 5: MEDIA LIBRARY */}
      {activeTab === "library" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-extrabold text-[#0F294A]">
              Media Library (Foto &amp; Video)
            </h2>
            <label className="inline-flex items-center gap-2 rounded-xl bg-[#0F294A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E88E5] cursor-pointer transition">
              {uploadingLibrary ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>Unggah Media ke Library</span>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleLibraryUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {mediaItems.map((m) => (
              <Card key={m.id} className="overflow-hidden flex flex-col">
                <div className="aspect-square bg-slate-100">
                  {m.media_type === "video" ? (
                    <video
                      src={m.media_url}
                      controls
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={m.media_url}
                      alt={m.caption}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="p-3 space-y-2">
                  <p className="text-xs font-medium text-slate-700 truncate">
                    {m.caption}
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPostForm((prev) => ({
                          ...prev,
                          media_url: m.media_url,
                          media_type:
                            m.media_type === "video" ? "video" : "image",
                        }));
                        setActiveTab("studio");
                      }}
                      className="flex-1 rounded-lg bg-sky-50 px-2 py-1.5 text-[11px] font-bold text-[#1E88E5] hover:bg-sky-100 cursor-pointer"
                    >
                      Pakai di Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(m.media_url)}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 cursor-pointer"
                      title="Salin URL"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: APPROVAL & AUTO PUBLISH */}
      {activeTab === "approval" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#0F294A]">
              Persetujuan Admin (Approval) &amp; Auto Publish
            </h2>
          </div>

          {posts.length === 0 ? (
            <Card className="p-10 text-center text-slate-500">
              Belum ada antrean konten.
            </Card>
          ) : (
            posts.map((p) => (
              <Card key={p.id} className="p-5 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          p.status === "published"
                            ? "green"
                            : p.status === "pending_approval"
                            ? "orange"
                            : "blue"
                        }
                      >
                        {p.status}
                      </Badge>
                      {(p.platforms || []).map((pl) => (
                        <span
                          key={pl}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${PLATFORM_META[pl]?.bg} ${PLATFORM_META[pl]?.color}`}
                        >
                          {PLATFORM_META[pl]?.label}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-base font-bold text-[#0F294A]">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {p.caption}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Dibuat oleh: {p.created_by_email || "-"}
                      {p.approved_by_email
                        ? ` • Disetujui: ${p.approved_by_email}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isSuperAdmin && p.status === "pending_approval" && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleApprove(p, "scheduled")}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Setujui &amp; Jadwalkan</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleApprove(p, "draft")}
                        >
                          <XCircle className="h-4 w-4 text-red-500" />
                          <span>Kembalikan ke Draft</span>
                        </Button>
                      </>
                    )}

                    {isSuperAdmin && p.status !== "published" && (
                      <Button
                        size="sm"
                        variant="accent"
                        disabled={publishingId === p.id}
                        onClick={() => handleAutoPublish(p.id)}
                      >
                        {publishingId === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        <span>Auto Publish Sekarang</span>
                      </Button>
                    )}

                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeletePost(p.id)}
                        className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB 7: AKUN MULTI-PLATFORM */}
      {activeTab === "accounts" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#0F294A]">
                Akun Media Sosial Terhubung (TikTok, Instagram, Facebook,
                YouTube)
              </h2>
              <p className="text-xs text-slate-500">
                Hubungkan akun menggunakan Webhook Auto-Publish (Make / n8n /
                Zapier) atau API resmi tanpa menyimpan password mentah di
                database.
              </p>
            </div>
            {isSuperAdmin && (
              <Button
                variant="accent"
                onClick={() =>
                  setEditingAccount({
                    platform: "instagram",
                    account_name: "",
                    account_handle: "",
                    account_email: "",
                    status: "connected",
                    webhook_url: "",
                    followers_count: 0,
                    notes: "",
                  })
                }
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Akun</span>
              </Button>
            )}
          </div>

          {editingAccount && isSuperAdmin && (
            <Card className="p-6 border-[#1E88E5]/40 shadow-md">
              <form onSubmit={handleSaveAccount} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    value={editingAccount.platform || "instagram"}
                    onChange={(e) =>
                      setEditingAccount({
                        ...editingAccount,
                        platform: e.target.value as SocialPlatform,
                      })
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                  >
                    <option value="tiktok">TikTok</option>
                    <option value="instagram">Instagram</option>
                    <option value="facebook">Facebook</option>
                    <option value="youtube">YouTube</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Nama Akun"
                    value={editingAccount.account_name || ""}
                    onChange={(e) =>
                      setEditingAccount({
                        ...editingAccount,
                        account_name: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Handle (@gresikmengajar)"
                    value={editingAccount.account_handle || ""}
                    onChange={(e) =>
                      setEditingAccount({
                        ...editingAccount,
                        account_handle: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="email"
                    placeholder="Email Akun (opsional)"
                    value={editingAccount.account_email || ""}
                    onChange={(e) =>
                      setEditingAccount({
                        ...editingAccount,
                        account_email: e.target.value,
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                  />
                  <select
                    value={editingAccount.status || "connected"}
                    onChange={(e) =>
                      setEditingAccount({
                        ...editingAccount,
                        status: e.target.value as SocialAccountStatus,
                      })
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                  >
                    <option value="connected">Connected (Terhubung)</option>
                    <option value="pending_oauth">
                      Pending OAuth / Webhook
                    </option>
                    <option value="disconnected">Disconnected</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Jumlah Pengikut"
                    value={editingAccount.followers_count || 0}
                    onChange={(e) =>
                      setEditingAccount({
                        ...editingAccount,
                        followers_count: Number(e.target.value),
                      })
                    }
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none"
                  />
                </div>
                <input
                  type="url"
                  placeholder="Webhook URL Auto-Publish (opsional: https://hook.eu1.make.com/...)"
                  value={editingAccount.webhook_url || ""}
                  onChange={(e) =>
                    setEditingAccount({
                      ...editingAccount,
                      webhook_url: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono outline-none"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingAccount(null)}
                  >
                    Batal
                  </Button>
                  <Button type="submit" variant="primary">
                    Simpan Akun
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {accounts.map((acc) => {
              const meta = PLATFORM_META[acc.platform];
              return (
                <Card key={acc.id} className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${meta.bg} ${meta.color}`}
                      >
                        {meta.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            acc.status === "connected" ? "green" : "orange"
                          }
                        >
                          {acc.status}
                        </Badge>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => setEditingAccount(acc)}
                            className="rounded-lg border border-slate-200 p-1.5 text-[#1E88E5] cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h3 className="font-bold text-[#0F294A]">
                      {acc.account_name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {acc.account_handle}
                      {acc.account_email ? ` • ${acc.account_email}` : ""}
                    </p>
                    {acc.notes && (
                      <p className="text-xs text-slate-500 mt-2">{acc.notes}</p>
                    )}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Pengikut: {acc.followers_count.toLocaleString("id-ID")}
                    </span>
                    <span>
                      {acc.webhook_url ? "Webhook Aktif" : "Belum ada Webhook"}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
