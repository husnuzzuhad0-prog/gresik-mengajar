import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  DEMO_ALBUMS,
  DEMO_CATEGORIES,
  DEMO_GALLERIES,
  DEMO_MEMBERS,
  DEMO_NEWS,
  DEMO_PARTNERSHIPS,
  DEMO_PROFILE,
  DEMO_PROGRAMS,
  DEMO_SETTINGS,
  DEMO_TESTIMONIALS,
} from "./demo-data";
import type {
  GalleryAlbum,
  GalleryItem,
  NewsCategory,
  NewsItem,
  OrganizationalMember,
  OrgProfile,
  Partnership,
  Program,
  Testimonial,
  WebsiteSettings,
} from "@/types/database";

export async function getWebsiteSettings(): Promise<{
  data: WebsiteSettings;
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { data: DEMO_SETTINGS, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("website_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return { data: DEMO_SETTINGS, isDemo: true };
    }
    return {
      data: { ...DEMO_SETTINGS, ...(data as Partial<WebsiteSettings>) },
      isDemo: Boolean(data.is_demo_stats),
    };
  } catch {
    return { data: DEMO_SETTINGS, isDemo: true };
  }
}

export async function getActiveTestimonials(): Promise<{
  data: Testimonial[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { data: DEMO_TESTIMONIALS, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: DEMO_TESTIMONIALS, isDemo: true };
    }
    const list = data as Testimonial[];
    return { data: list, isDemo: list.every((t) => t.is_demo) };
  } catch {
    return { data: DEMO_TESTIMONIALS, isDemo: true };
  }
}

export async function getOrgProfile(): Promise<{
  data: OrgProfile;
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { data: DEMO_PROFILE, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return { data: DEMO_PROFILE, isDemo: true };
    }
    return { data: data as OrgProfile, isDemo: false };
  } catch {
    return { data: DEMO_PROFILE, isDemo: true };
  }
}

export async function getOrgMembers(): Promise<{
  data: OrganizationalMember[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { data: DEMO_MEMBERS, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("organizational_members")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return { data: DEMO_MEMBERS, isDemo: true };
    }
    return { data: data as OrganizationalMember[], isDemo: false };
  } catch {
    return { data: DEMO_MEMBERS, isDemo: true };
  }
}

export async function getPrograms(onlyFeatured = false): Promise<{
  data: Program[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    const list = onlyFeatured
      ? DEMO_PROGRAMS.filter((p) => p.is_featured)
      : DEMO_PROGRAMS;
    return { data: list, isDemo: true };
  }
  try {
    const supabase = await createClient();
    let query = supabase
      .from("programs")
      .select("*")
      .neq("status", "draft")
      .order("created_at", { ascending: false });

    if (onlyFeatured) {
      query = query.eq("is_featured", true);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      const list = onlyFeatured
        ? DEMO_PROGRAMS.filter((p) => p.is_featured)
        : DEMO_PROGRAMS;
      return { data: list, isDemo: true };
    }
    return { data: data as Program[], isDemo: false };
  } catch {
    return { data: DEMO_PROGRAMS, isDemo: true };
  }
}

export async function getProgramBySlug(slug: string): Promise<{
  data: Program | null;
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    const found = DEMO_PROGRAMS.find((p) => p.slug === slug) || null;
    return { data: found, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("programs")
      .select("*")
      .eq("slug", slug)
      .neq("status", "draft")
      .maybeSingle();

    if (error || !data) {
      const found = DEMO_PROGRAMS.find((p) => p.slug === slug) || null;
      return { data: found, isDemo: true };
    }
    return { data: data as Program, isDemo: false };
  } catch {
    const found = DEMO_PROGRAMS.find((p) => p.slug === slug) || null;
    return { data: found, isDemo: true };
  }
}

export async function getNewsCategories(): Promise<NewsCategory[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_CATEGORIES;
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("news_categories")
      .select("*")
      .order("name", { ascending: true });
    if (error || !data || data.length === 0) {
      return DEMO_CATEGORIES;
    }
    return data as NewsCategory[];
  } catch {
    return DEMO_CATEGORIES;
  }
}

export async function getPublishedNews(options?: {
  categorySlug?: string;
  search?: string;
  limit?: number;
}): Promise<{ data: NewsItem[]; isDemo: boolean }> {
  if (!isSupabaseConfigured()) {
    let items = [...DEMO_NEWS];
    if (options?.categorySlug) {
      items = items.filter((n) => n.category?.slug === options.categorySlug);
    }
    if (options?.search) {
      const q = options.search.toLowerCase();
      items = items.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q)
      );
    }
    if (options?.limit) {
      items = items.slice(0, options.limit);
    }
    return { data: items, isDemo: true };
  }

  try {
    const supabase = await createClient();
    const nowIso = new Date().toISOString();
    let query = supabase
      .from("news")
      .select("*, category:news_categories(*)")
      .in("status", ["published", "scheduled"])
      .or(`published_at.is.null,published_at.lte.${nowIso}`)
      .order("published_at", { ascending: false, nullsFirst: false });

    if (options?.search) {
      query = query.or(
        `title.ilike.%${options.search}%,summary.ilike.%${options.search}%`
      );
    }
    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { data, error } = await query;
    if (error || !data || data.length === 0) {
      let items = [...DEMO_NEWS];
      if (options?.categorySlug) {
        items = items.filter((n) => n.category?.slug === options.categorySlug);
      }
      if (options?.search) {
        const q = options.search.toLowerCase();
        items = items.filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.summary.toLowerCase().includes(q)
        );
      }
      if (options?.limit) items = items.slice(0, options.limit);
      return { data: items, isDemo: true };
    }

    let list = data as NewsItem[];
    if (options?.categorySlug) {
      list = list.filter((n) => n.category?.slug === options.categorySlug);
    }
    return { data: list, isDemo: false };
  } catch {
    return { data: DEMO_NEWS, isDemo: true };
  }
}

export async function getNewsBySlug(slug: string): Promise<{
  data: NewsItem | null;
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    const found = DEMO_NEWS.find((n) => n.slug === slug) || null;
    return { data: found, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("news")
      .select("*, category:news_categories(*)")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) {
      const found = DEMO_NEWS.find((n) => n.slug === slug) || null;
      return { data: found, isDemo: true };
    }

    // Increment views count asynchronously (best-effort)
    supabase
      .from("news")
      .update({ views_count: (data.views_count || 0) + 1 })
      .eq("id", data.id)
      .then(() => {});

    return { data: data as NewsItem, isDemo: false };
  } catch {
    const found = DEMO_NEWS.find((n) => n.slug === slug) || null;
    return { data: found, isDemo: true };
  }
}

export async function getGalleryData(): Promise<{
  albums: GalleryAlbum[];
  items: GalleryItem[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { albums: DEMO_ALBUMS, items: DEMO_GALLERIES, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const [{ data: albums }, { data: items }] = await Promise.all([
      supabase.from("gallery_albums").select("*").order("year", { ascending: false }),
      supabase.from("galleries").select("*").order("created_at", { ascending: false }),
    ]);

    if ((!albums || albums.length === 0) && (!items || items.length === 0)) {
      return { albums: DEMO_ALBUMS, items: DEMO_GALLERIES, isDemo: true };
    }
    return {
      albums: (albums as GalleryAlbum[]) || [],
      items: (items as GalleryItem[]) || [],
      isDemo: false,
    };
  } catch {
    return { albums: DEMO_ALBUMS, items: DEMO_GALLERIES, isDemo: true };
  }
}

export async function getActivePartnerships(): Promise<{
  data: Partnership[];
  isDemo: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { data: DEMO_PARTNERSHIPS, isDemo: true };
  }
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("partnerships")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: DEMO_PARTNERSHIPS, isDemo: true };
    }
    return { data: data as Partnership[], isDemo: false };
  } catch {
    return { data: DEMO_PARTNERSHIPS, isDemo: true };
  }
}
