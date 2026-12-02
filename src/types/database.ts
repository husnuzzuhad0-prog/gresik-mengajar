export type StaffRole = "super_admin" | "kontributor" | "pengurus";

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: StaffRole;
  permissions?: string[];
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
  cta_primary_text?: string;
  cta_secondary_text?: string;
  cta_volunteer_text?: string;
  show_stats_section?: boolean;
  show_programs_section?: boolean;
  show_news_section?: boolean;
  show_gallery_section?: boolean;
  show_testimonials_section?: boolean;
  show_faq_section?: boolean;
  show_collab_section?: boolean;
  apk_enabled?: boolean;
  apk_download_url?: string | null;
  apk_version?: string;
  apk_size?: string;
  apk_release_notes?: string;
  custom_texts?: Record<string, string>;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// DOMS (DIGITAL ORGANIZATION MANAGEMENT SYSTEM) TYPES
// ============================================================================
export type DomsRole = "super_admin" | "pengurus" | "kontributor" | "relawan";
export type AccountStatus = "active" | "restricted" | "suspended";
export type VerificationStatus = "pending" | "approved" | "rejected";
export type MembershipStatus = "active" | "inactive";

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  full_name: string;
  primary_role: DomsRole;
  active_role: DomsRole;
  account_status: AccountStatus;
  is_online: boolean;
  last_seen_at: string | null;
  privacy_show_online: boolean;
  created_at: string;
  updated_at: string;
}

export interface Division {
  id: string;
  name: string;
  slug: string;
  description: string;
  coordinator_name: string | null;
  created_at: string;
}

export interface VolunteerEducation {
  id?: string;
  level: string;
  institution_name: string;
  major: string;
  start_year: string;
  end_year: string;
}

export interface VolunteerExperience {
  id?: string;
  organization_name: string;
  position: string;
  period: string;
  description: string;
}

export interface VolunteerProfile {
  id: string;
  user_id: string;
  volunteer_code: string | null;
  full_name: string;
  birth_place: string;
  birth_date: string | null;
  gender: string;
  address: string;
  whatsapp: string;
  email: string;
  institution: string;
  skills: string;
  interests: string;
  education_experience: string;
  social_experience: string;
  empowerment_experience: string;
  preferred_division: string;
  motivation_reason: string;
  motivation_contribution: string;
  motivation_experience: string;
  motivation_expectation: string;
  photo_url: string | null;
  cv_url: string | null;
  certificate_url: string | null;
  agreed_policy: boolean;
  agreed_ethics: boolean;
  agreed_data_accuracy: boolean;
  agreed_privacy: boolean;
  agreed_public_directory: boolean;
  show_institution_public: boolean;
  show_division_public: boolean;
  verification_status: VerificationStatus;
  membership_status: MembershipStatus;
  division_id: string | null;
  division?: Division | null;
  joined_at: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivitySchedule {
  id: string;
  program_id: string | null;
  title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  meeting_point?: string;
  equipment_notes?: string;
  volunteer_quota?: number;
  pic_name: string;
  assigned_user_ids: string[];
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  created_at: string;
}

export interface WorkPlanConfirmation {
  id: string;
  work_plan_id: string;
  user_id: string;
  can_participate: boolean;
  commitment_statement: boolean;
  notes: string;
  confirmed_by_pengurus: boolean;
  confirmed_at: string | null;
  created_at: string;
}

export interface WorkPlan {
  id: string;
  title: string;
  background: string;
  objectives: string;
  target_audience: string;
  success_indicators: string;
  stages_json: Array<{ title: string; done: boolean }>;
  schedule_text: string;
  pic_name: string;
  division_id: string | null;
  resource_needs: string;
  beneficiary_target: string;
  status:
    | "draft"
    | "pending_approval"
    | "approved"
    | "ready"
    | "in_progress"
    | "completed"
    | "postponed";
  progress_percent: number;
  allow_comments: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatGroup {
  id: string;
  name: string;
  description: string;
  group_type: "umum" | "koordinasi" | "pendidikan" | "divisi" | "khusus";
  created_at: string;
}

export interface ChatMessage {
  id: string;
  group_id: string | null;
  conversation_id: string | null;
  sender_id: string;
  sender_name: string;
  content: string;
  attachment_url: string | null;
  attachment_name: string | null;
  attachment_type: string | null;
  reply_to_id: string | null;
  forwarded_from: string | null;
  is_deleted: boolean;
  read_by: string[];
  created_at: string;
}

export interface ContributionHistory {
  id: string;
  user_id: string;
  program_id: string | null;
  activity_name: string;
  activity_date: string;
  role_position: string;
  attendance: string;
  service_hours: number;
  documentation_url: string | null;
  evaluation: string;
  created_at: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  certificate_code: string;
  title: string;
  recipient_name: string;
  volunteer_code: string | null;
  service_hours: number;
  issued_at: string;
  issued_by: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  target_role: "all" | "pengurus" | "kontributor" | "relawan";
  is_pinned: boolean;
  author_name: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string | null;
  title: string;
  message: string;
  notif_type: string;
  link_url: string | null;
  is_read: boolean;
  created_at: string;
}
