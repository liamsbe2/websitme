export interface Business {
  place_id: string;
  name: string;
  address: string;
  phone?: string;
  rating?: number;
  review_count?: number;
  categories?: string[];
  lat?: number;
  lng?: number;
  utc_offset_minutes?: number;
}

export interface Contact {
  id: number;
  place_id: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  contact_method: 'whatsapp' | 'email' | 'both' | 'email_only';
  status: 'pending' | 'sent' | 'replied' | 'not_interested';
  crm_stage: 'new' | 'contacted' | 'interested' | 'meeting' | 'won' | 'lost';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Reply {
  id: number;
  contact_id: number;
  contact_name?: string;
  contact_phone?: string;
  message: string;
  received_at: string;
}

export interface FollowUp {
  id: number;
  contact_id: number;
  contact_name?: string;
  scheduled_at: string;
  message: string;
  status: 'pending' | 'sent' | 'cancelled';
  created_at: string;
}

export interface Campaign {
  id: number;
  name: string;
  keyword: string;
  cities: string; // JSON array string
  radius: number;
  min_rating: number;
  min_reviews: number;
  schedule?: string;
  last_run_at?: string;
  status: 'active' | 'paused';
  created_at: string;
}

export interface QuickReply {
  id: number;
  label: string;
  message: string;
  order_no: number;
}

export type PipelineStage = 'new' | 'contacted' | 'interested' | 'meeting' | 'won' | 'lost';

export interface QueueState {
  total: number;
  sent: number;
  failed: number;
  skipped: number;
  current: string | null;
  running: boolean;
  errors: { name: string; reason: string }[];
}

export interface AnalyticsStats {
  totalContacted: number;
  totalReplied: number;
  replyRate: number;
  totalWon: number;
  conversionRate: number;
  sentThisWeek: number;
  repliesThisWeek: number;
  bestKeywords: { keyword: string; count: number }[];
  bestCities: { city: string; count: number }[];
  dailySent: { date: string; count: number }[];
}

export interface GeneratedMessage {
  whatsappText: string;
  emailSubject: string;
  emailBody: string;
  language: string;
}
