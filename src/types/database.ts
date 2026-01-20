export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          domain: string
          name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          domain: string
          name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          domain?: string
          name?: string
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: string
          company_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: string
          company_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: string
          company_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      clients: {
        Row: {
          id: string
          company_id: string
          name: string
          meta_ad_account_id: string
          meta_access_token: string
          meta_token_expires_at: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          name: string
          meta_ad_account_id: string
          meta_access_token: string
          meta_token_expires_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          name?: string
          meta_ad_account_id?: string
          meta_access_token?: string
          meta_token_expires_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      events: {
        Row: {
          id: string
          client_id: string
          name: string
          start_date: string
          end_date: string | null
          location: string | null
          description: string | null
          event_type: string | null
          some_status: string
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          name: string
          start_date: string
          end_date?: string | null
          location?: string | null
          description?: string | null
          event_type?: string | null
          some_status?: string
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          name?: string
          start_date?: string
          end_date?: string | null
          location?: string | null
          description?: string | null
          event_type?: string | null
          some_status?: string
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      campaign_ideas: {
        Row: {
          id: string
          client_id: string
          title: string
          description: string | null
          status: string
          priority: string
          target_audience: string | null
          budget_estimate: number | null
          created_by: string | null
          assigned_to: string | null
          event_id: string | null
          due_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          title: string
          description?: string | null
          status?: string
          priority?: string
          target_audience?: string | null
          budget_estimate?: number | null
          created_by?: string | null
          assigned_to?: string | null
          event_id?: string | null
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          title?: string
          description?: string | null
          status?: string
          priority?: string
          target_audience?: string | null
          budget_estimate?: number | null
          created_by?: string | null
          assigned_to?: string | null
          event_id?: string | null
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      meta_campaigns: {
        Row: {
          id: string
          client_id: string
          meta_campaign_id: string
          name: string
          status: string | null
          objective: string | null
          spend_cap: number | null
          daily_budget: number | null
          lifetime_budget: number | null
          start_time: string | null
          stop_time: string | null
          effective_status: string | null
          configured_status: string | null
          insights: Json
          last_synced_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          meta_campaign_id: string
          name: string
          status?: string | null
          objective?: string | null
          spend_cap?: number | null
          daily_budget?: number | null
          lifetime_budget?: number | null
          start_time?: string | null
          stop_time?: string | null
          effective_status?: string | null
          configured_status?: string | null
          insights?: Json
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          meta_campaign_id?: string
          name?: string
          status?: string | null
          objective?: string | null
          spend_cap?: number | null
          daily_budget?: number | null
          lifetime_budget?: number | null
          start_time?: string | null
          stop_time?: string | null
          effective_status?: string | null
          configured_status?: string | null
          insights?: Json
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      meta_ad_sets: {
        Row: {
          id: string
          client_id: string
          meta_campaign_id: string
          meta_ad_set_id: string
          name: string
          status: string | null
          optimization_goal: string | null
          billing_event: string | null
          bid_amount: number | null
          daily_budget: number | null
          lifetime_budget: number | null
          start_time: string | null
          end_time: string | null
          effective_status: string | null
          configured_status: string | null
          targeting: Json
          insights: Json
          last_synced_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          meta_campaign_id: string
          meta_ad_set_id: string
          name: string
          status?: string | null
          optimization_goal?: string | null
          billing_event?: string | null
          bid_amount?: number | null
          daily_budget?: number | null
          lifetime_budget?: number | null
          start_time?: string | null
          end_time?: string | null
          effective_status?: string | null
          configured_status?: string | null
          targeting?: Json
          insights?: Json
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          meta_campaign_id?: string
          meta_ad_set_id?: string
          name?: string
          status?: string | null
          optimization_goal?: string | null
          billing_event?: string | null
          bid_amount?: number | null
          daily_budget?: number | null
          lifetime_budget?: number | null
          start_time?: string | null
          end_time?: string | null
          effective_status?: string | null
          configured_status?: string | null
          targeting?: Json
          insights?: Json
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      meta_ads: {
        Row: {
          id: string
          client_id: string
          meta_ad_set_id: string
          meta_ad_id: string
          name: string
          status: string | null
          effective_status: string | null
          configured_status: string | null
          creative: Json
          insights: Json
          last_synced_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_id: string
          meta_ad_set_id: string
          meta_ad_id: string
          name: string
          status?: string | null
          effective_status?: string | null
          configured_status?: string | null
          creative?: Json
          insights?: Json
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          meta_ad_set_id?: string
          meta_ad_id?: string
          name?: string
          status?: string | null
          effective_status?: string | null
          configured_status?: string | null
          creative?: Json
          insights?: Json
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      event_meta_campaign_links: {
        Row: {
          id: string
          event_id: string
          meta_campaign_id: string
          linked_at: string
          linked_by: string | null
        }
        Insert: {
          id?: string
          event_id: string
          meta_campaign_id: string
          linked_at?: string
          linked_by?: string | null
        }
        Update: {
          id?: string
          event_id?: string
          meta_campaign_id?: string
          linked_at?: string
          linked_by?: string | null
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string | null
          link: string | null
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          message?: string | null
          link?: string | null
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          message?: string | null
          link?: string | null
          read?: boolean
          created_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          content: string
          created_by: string | null
          entity_type: string
          entity_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          content: string
          created_by?: string | null
          entity_type: string
          entity_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          content?: string
          created_by?: string | null
          entity_type?: string
          entity_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      ai_prompts: {
        Row: {
          id: string
          company_id: string
          name: string
          system_prompt: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          name: string
          system_prompt: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          name?: string
          system_prompt?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

// Type helpers
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type InsertDto<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']

export type UpdateDto<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']

// Enums
export type SomeStatus =
  | 'ikke_planlagt'
  | 'planlagt'
  | 'i_gang'
  | 'aktiv'
  | 'afsluttet'

export type CampaignIdeaStatus =
  | 'draft'
  | 'review'
  | 'approved'
  | 'in_progress'
  | 'completed'
  | 'rejected'

export type CampaignIdeaPriority =
  | 'low'
  | 'medium'
  | 'high'
  | 'urgent'

export type UserRole =
  | 'user'
  | 'admin'
  | 'super_admin'
