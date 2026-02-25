// ============================================================
// CRM Lite — Shared TypeScript Types
// ============================================================

export type ContactSource =
  | 'referral'
  | 'website'
  | 'cold-outreach'
  | 'event'
  | 'partner'
  | 'other'

export interface Contact {
  id: string
  name: string
  phone: string | null
  email: string | null
  company: string | null
  source: ContactSource | null
  tags: string[]
  created_at: string
  updated_at: string
}

export type LeadStage = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost'

export interface Lead {
  id: string
  contact_id: string | null
  title: string
  stage: LeadStage
  value: number | null
  notes: string | null
  created_at: string
  updated_at: string
  // joined from contacts
  contact?: Contact
}

export type TaskStatus = 'todo' | 'done'

export interface Task {
  id: string
  contact_id: string | null
  lead_id: string | null
  title: string
  due_date: string | null        // ISO date string YYYY-MM-DD
  status: TaskStatus
  created_at: string
  updated_at: string
  // joined
  contact?: Pick<Contact, 'id' | 'name'>
  lead?: Pick<Lead, 'id' | 'title'>
}

export interface Note {
  id: string
  contact_id: string
  body: string
  created_at: string
}

// Dashboard summary
export interface DashboardMetrics {
  total_leads: number
  qualified_leads: number
  won_this_month: number
  tasks_due_today: number
}

// API helpers
export type ApiSuccess<T> = { data: T; error: null }
export type ApiError = { data: null; error: string }
export type ApiResponse<T> = ApiSuccess<T> | ApiError
