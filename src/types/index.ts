// ── Auth & Users ──────────────────────────────────────────────
export type Role = 'admin' | 'manager' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatar?: string;
  created_at: string;
  is_active: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

// Add session type for Supabase
export interface AuthSession {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

// ── Events ───────────────────────────────────────────────────
export interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  date_start: string;
  date_end: string;
  location: string;
  capacity: number;
  registered_count: number;
  price: number;
  category: string;
  image_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventFormData {
  title: string;
  slug: string;
  description: string;
  date_start: string;
  date_end: string;
  location: string;
  capacity: number;
  price: number;
  category: string;
  image_url?: string;
  is_active: boolean;
}

// ── Registrations ────────────────────────────────────────────
export interface Registration {
  id: string;
  event_id: string;
  user_id?: string;
  name: string;
  email: string;
  phone: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  check_in_status: 'checked_in' | 'pending';
  payment_status: 'paid' | 'pending' | 'free';
  custom_fields_data?: Record<string, unknown>;
  qr_code: string;
  created_at: string;
  event?: Event;
}

export interface RegistrationFormData {
  name: string;
  email: string;
  phone: string;
  custom_fields?: Record<string, unknown>;
  questionnaire_responses?: QuestionnaireResponsePayload[];
}

// ── Custom Fields ────────────────────────────────────────────
export type CustomFieldType =
  | 'text'
  | 'email'
  | 'phone'
  | 'dropdown'
  | 'radio'
  | 'checkbox'
  | 'textarea'
  | 'number'
  | 'date';

export interface CustomField {
  id: string;
  event_id: string;
  label: string;
  type: CustomFieldType;
  required: boolean;
  options?: string[];
  order: number;
}

// ── Questionnaires ───────────────────────────────────────────
export type QuestionType = 'multiple_choice' | 'text' | 'rating_scale' | 'yes_no';
export type QuestionnaireType = 'pre_event' | 'post_event';

export interface Question {
  id: string;
  questionnaire_id: string;
  text: string;
  type: QuestionType;
  options?: string[];
  required: boolean;
  order: number;
}

export interface Questionnaire {
  id: string;
  event_id: string;
  name: string;
  type: QuestionnaireType;
  questions: Question[];
  created_at: string;
}

export interface QuestionnaireResponsePayload {
  question_id: string;
  answer: string | number | boolean;
}

export interface QuestionnaireResponse {
  id: string;
  questionnaire_id: string;
  registration_id: string;
  responses: QuestionnaireResponsePayload[];
  created_at: string;
}

// ── Waitlist ─────────────────────────────────────────────────
export type WaitlistStatus = 'waiting' | 'notified' | 'registered';

export interface WaitlistEntry {
  id: string;
  event_id: string;
  name: string;
  email: string;
  phone: string;
  group_size: number;
  position: number;
  status: WaitlistStatus;
  created_at: string;
}

// ── Financial ────────────────────────────────────────────────
export type SponsorTier = 'platinum' | 'gold' | 'silver' | 'bronze';
export type ExpenseCategory =
  | 'venue'
  | 'catering'
  | 'marketing'
  | 'materials'
  | 'equipment'
  | 'staff'
  | 'other';

export interface Sponsor {
  id: string;
  event_id: string;
  name: string;
  tier: SponsorTier;
  amount: number;
  contact: string;
  display_on_event: boolean;
}

export interface Expense {
  id: string;
  event_id: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
}

export interface FinancialSummary {
  revenue: number;
  sponsorships: number;
  paid_registrations: number;
  expenses: number;
  net_balance: number;
  profit_margin: number;
}

// ── Partners (Global) ────────────────────────────────────────
export interface Partner {
  id: string;
  name: string;
  category: string;
  description?: string;
  website_url?: string;
  logo_url?: string;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ── Blog ─────────────────────────────────────────────────────
export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  status: 'publicado' | 'rascunho';
  image_url?: string;
  created_at: string;
  updated_at: string;
}

// ── Newsletter ───────────────────────────────────────────────
export interface NewsletterSubscriber {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'unsubscribed';
  subscribed_at: string;
}

// ── Check-in ─────────────────────────────────────────────────
export interface CheckInResult {
  success: boolean;
  message: string;
  participant_name?: string;
  registration?: Registration;
}

export interface CheckInStats {
  total: number;
  checked_in: number;
  pending: number;
  attendance_rate: number;
}

// ── Dashboard ────────────────────────────────────────────────
export interface DashboardStats {
  total_events: number;
  total_registrations: number;
  today_registrations: number;  // API returns this field name
  total_revenue: number;
  newsletter_subscribers: number;
}

export interface AnalyticsData {
  registrations_over_time: { date: string; count: number }[];
  revenue_over_time: { date: string; amount: number }[];
  events_by_category: { category: string; count: number }[];
  total_revenue: number;
  total_registrations: number;
  published_posts: number;
  newsletter_growth: number;
}

// ── Settings ─────────────────────────────────────────────────
export interface SiteSettings {
  site_name: string;
  description: string;
  contact_email: string;
  social_facebook?: string;
  social_instagram?: string;
  social_twitter?: string;
  social_linkedin?: string;
}

// ── API Helpers ──────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}
