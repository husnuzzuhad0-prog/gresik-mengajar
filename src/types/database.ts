export type StaffRole = "super_admin" | "kontributor" | "pengurus";

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: StaffRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoreValue {
  title: string;
  description: string;
  icon?: string;
}

export interface OrgProfile {
  id: string;
  history: string;
  background: string;
  vision: string;
  mission: string[];
  objectives: string[];
  core_values: CoreValue[];
  cover_image_url: string | null;
  activity_images: string[];
  created_at: string;
  updated_at: string;
}

export interface OrganizationalMember {
  id: string;
  name: string;
  position: string;
  division: string;
  is_founder: boolean;
  bio: string | null;
  photo_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type ProgramStatus = "active" | "upcoming" | "completed" | "draft";

export interface Program {
  id: string;
  name: string;
  slug: string;
  cover_image_url: string | null;
  short_description: string;
  description: string;
  objectives: string;
  beneficiaries: string;
  location: string;
  schedule: string;
  status: ProgramStatus;
  documentation_urls: string[];
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export type NewsStatus = "draft" | "published" | "scheduled";

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  thumbnail_url: string | null;
  author_name: string;
  category_id: string | null;
  category?: NewsCategory | null;
  status: NewsStatus;
  published_at: string | null;
  views_count: number;
  seo_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string;
  year: number;
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  album_id: string | null;
  media_type: "photo" | "video";
  media_url: string;
  caption: string;
  event_date: string | null;
  location: string | null;
  category: string;
  year: number;
  created_at: string;
  updated_at: string;
}

export type VolunteerStatus = "pending" | "reviewed" | "accepted" | "rejected";

export interface Volunteer {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string;
  domicile: string;
  education_occupation: string;
  motivation: string;
  status: VolunteerStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export type PartnershipStatus = "active" | "pending" | "archived";

export interface Partnership {
  id: string;
  partner_name: string;
  partner_type: string;
  logo_url: string | null;
  profile_description: string;
  collaboration_doc_url: string | null;
  contact_person: string | null;
  contact_email: string | null;
  contact_whatsapp: string | null;
  proposal_message: string | null;
  status: PartnershipStatus;
  created_at: string;
  updated_at: string;
}

export type MessageStatus = "unread" | "read" | "replied";

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  sender_whatsapp: string | null;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
  updated_at: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  photo_url: string | null;
  rating: number;
  display_order: number;
  is_active: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export type SocialPlatform = "tiktok" | "instagram" | "facebook" | "youtube";
export type SocialAccountStatus = "connected" | "pending_oauth" | "disconnected";
export type SocialPostStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "scheduled"
  | "published"
  | "failed";

export interface SocialAccount {
  id: string;
  platform: SocialPlatform;
  account_name: string;
  account_handle: string;
  account_email: string | null;
  status: SocialAccountStatus;
  webhook_url: string | null;
  followers_count: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SocialPost {
  id: string;
  title: string;
  caption: string;
  hashtags: string;
  media_urls: string[];
  media_type: "image" | "video" | "carousel";
  platforms: SocialPlatform[];
  scheduled_at: string | null;
  published_at: string | null;
  status: SocialPostStatus;
  approval_notes: string | null;
  created_by_email: string | null;
  approved_by_email: string | null;
  reach_count: number;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettings {
  id: string;
  site_name: string;
  tagline: string;
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  hero_title: string;
  hero_subtitle: string;
  hero_banners: string[];
  stats_volunteers: number;
  stats_programs: number;
  stats_activities: number;
  stats_partners: number;
  stats_beneficiaries: number;
  is_demo_stats: boolean;
  contact_address: string;
  contact_email: string;
  contact_whatsapp: string;
  google_maps_embed: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  tiktok_url: string | null;
  linkedin_url: string | null;
  footer_description: string;
  seo_title: string;
  seo_description: string;
  google_analytics_id: string | null;
  announcement_enabled?: boolean;
  announcement_text?: string;
  announcement_link?: string;
  collab_title?: string;
  collab_description?: string;
  volunteer_page_title?: string;
  volunteer_page_subtitle?: string;
  volunteer_requirements?: string[];
  volunteer_benefits?: string[];
  partnership_page_title?: string;
  partnership_page_subtitle?: string;
  faqs?: FaqItem[];
  created_at: string;
  updated_at: string;
}
