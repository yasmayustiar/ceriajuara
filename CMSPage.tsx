import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          role_id: string;
          email: string;
          full_name: string;
          phone: string | null;
          avatar_url: string | null;
          address: string | null;
          is_active: boolean;
          email_verified: boolean;
          last_login: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role_id: string;
          email: string;
          full_name: string;
          phone?: string | null;
          avatar_url?: string | null;
          address?: string | null;
          is_active?: boolean;
          email_verified?: boolean;
          last_login?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role_id?: string;
          email?: string;
          full_name?: string;
          phone?: string | null;
          avatar_url?: string | null;
          address?: string | null;
          is_active?: boolean;
          email_verified?: boolean;
          last_login?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      roles: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          permissions: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          permissions?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          permissions?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      parents: {
        Row: {
          id: string;
          occupation: string | null;
          company: string | null;
          relationship: string | null;
          total_children: number;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          occupation?: string | null;
          company?: string | null;
          relationship?: string | null;
          total_children?: number;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          occupation?: string | null;
          company?: string | null;
          relationship?: string | null;
          total_children?: number;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      students: {
        Row: {
          id: string;
          parent_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          date_of_birth: string | null;
          gender: string | null;
          school: string | null;
          grade: string | null;
          address: string | null;
          notes: string | null;
          is_active: boolean;
          profile_image: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          parent_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          date_of_birth?: string | null;
          gender?: string | null;
          school?: string | null;
          grade?: string | null;
          address?: string | null;
          notes?: string | null;
          is_active?: boolean;
          profile_image?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          parent_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          date_of_birth?: string | null;
          gender?: string | null;
          school?: string | null;
          grade?: string | null;
          address?: string | null;
          notes?: string | null;
          is_active?: boolean;
          profile_image?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tutors: {
        Row: {
          id: string;
          employee_id: string | null;
          specialization: string[];
          education: string | null;
          experience_years: number;
          hourly_rate: number;
          rating: number;
          total_reviews: number;
          total_sessions: number;
          bio: string | null;
          certifications: string[];
          is_verified: boolean;
          is_active: boolean;
          available_days: string[];
          available_start_time: string;
          available_end_time: string;
          bank_name: string | null;
          bank_account_number: string | null;
          bank_account_name: string | null;
          pending_balance: number;
          available_balance: number;
          total_earnings: number;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          employee_id?: string | null;
          specialization?: string[];
          education?: string | null;
          experience_years?: number;
          hourly_rate?: number;
          rating?: number;
          total_reviews?: number;
          total_sessions?: number;
          bio?: string | null;
          certifications?: string[];
          is_verified?: boolean;
          is_active?: boolean;
          available_days?: string[];
          available_start_time?: string;
          available_end_time?: string;
          bank_name?: string | null;
          bank_account_number?: string | null;
          bank_account_name?: string | null;
          pending_balance?: number;
          available_balance?: number;
          total_earnings?: number;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          employee_id?: string | null;
          specialization?: string[];
          education?: string | null;
          experience_years?: number;
          hourly_rate?: number;
          rating?: number;
          total_reviews?: number;
          total_sessions?: number;
          bio?: string | null;
          certifications?: string[];
          is_verified?: boolean;
          is_active?: boolean;
          available_days?: string[];
          available_start_time?: string;
          available_end_time?: string;
          bank_name?: string | null;
          bank_account_number?: string | null;
          bank_account_name?: string | null;
          pending_balance?: number;
          available_balance?: number;
          total_earnings?: number;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      subjects: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon: string | null;
          color: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          color?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          icon?: string | null;
          color?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      packages: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          subject_id: string | null;
          total_sessions: number;
          duration_minutes: number;
          price: number;
          valid_days: number;
          is_active: boolean;
          features: string[];
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          subject_id?: string | null;
          total_sessions: number;
          duration_minutes?: number;
          price: number;
          valid_days?: number;
          is_active?: boolean;
          features?: string[];
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          subject_id?: string | null;
          total_sessions?: number;
          duration_minutes?: number;
          price?: number;
          valid_days?: number;
          is_active?: boolean;
          features?: string[];
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      student_packages: {
        Row: {
          id: string;
          student_id: string;
          package_id: string;
          parent_id: string;
          total_sessions: number;
          sessions_used: number;
          sessions_remaining: number;
          purchase_price: number;
          purchased_at: string;
          expires_at: string | null;
          is_active: boolean;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          package_id: string;
          parent_id: string;
          total_sessions: number;
          purchase_price: number;
          purchased_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          package_id?: string;
          parent_id?: string;
          total_sessions?: number;
          sessions_used?: number;
          purchase_price?: number;
          purchased_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          student_package_id: string;
          parent_id: string;
          amount: number;
          payment_method: string;
          payment_proof: string | null;
          status: string;
          rejection_reason: string | null;
          verified_by: string | null;
          verified_at: string | null;
          notes: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_package_id: string;
          parent_id: string;
          amount: number;
          payment_method?: string;
          payment_proof?: string | null;
          status?: string;
          rejection_reason?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          notes?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_package_id?: string;
          parent_id?: string;
          amount?: number;
          payment_method?: string;
          payment_proof?: string | null;
          status?: string;
          rejection_reason?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          notes?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      schedules: {
        Row: {
          id: string;
          student_id: string;
          tutor_id: string;
          student_package_id: string | null;
          subject_id: string | null;
          title: string | null;
          description: string | null;
          scheduled_date: string;
          start_time: string;
          end_time: string;
          status: string;
          location: string | null;
          meeting_link: string | null;
          notes: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          tutor_id: string;
          student_package_id?: string | null;
          subject_id?: string | null;
          title?: string | null;
          description?: string | null;
          scheduled_date: string;
          start_time: string;
          end_time: string;
          status?: string;
          location?: string | null;
          meeting_link?: string | null;
          notes?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          tutor_id?: string;
          student_package_id?: string | null;
          subject_id?: string | null;
          title?: string | null;
          description?: string | null;
          scheduled_date?: string;
          start_time?: string;
          end_time?: string;
          status?: string;
          location?: string | null;
          meeting_link?: string | null;
          notes?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      attendance: {
        Row: {
          id: string;
          schedule_id: string;
          student_id: string;
          tutor_id: string;
          check_in_time: string | null;
          check_out_time: string | null;
          check_in_selfie: string | null;
          check_out_selfie: string | null;
          status: string;
          notes: string | null;
          verified_by: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          schedule_id: string;
          student_id: string;
          tutor_id: string;
          check_in_time?: string | null;
          check_out_time?: string | null;
          check_in_selfie?: string | null;
          check_out_selfie?: string | null;
          status?: string;
          notes?: string | null;
          verified_by?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          schedule_id?: string;
          student_id?: string;
          tutor_id?: string;
          check_in_time?: string | null;
          check_out_time?: string | null;
          check_in_selfie?: string | null;
          check_out_selfie?: string | null;
          status?: string;
          notes?: string | null;
          verified_by?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      lesson_reports: {
        Row: {
          id: string;
          schedule_id: string;
          student_id: string;
          tutor_id: string;
          material_covered: string;
          progress_notes: string;
          homework_assigned: string | null;
          next_session_plan: string | null;
          tutor_notes: string | null;
          difficulty_level: string;
          student_engagement: string;
          status: string;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          schedule_id: string;
          student_id: string;
          tutor_id: string;
          material_covered: string;
          progress_notes: string;
          homework_assigned?: string | null;
          next_session_plan?: string | null;
          tutor_notes?: string | null;
          difficulty_level?: string;
          student_engagement?: string;
          status?: string;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          schedule_id?: string;
          student_id?: string;
          tutor_id?: string;
          material_covered?: string;
          progress_notes?: string;
          homework_assigned?: string | null;
          next_session_plan?: string | null;
          tutor_notes?: string | null;
          difficulty_level?: string;
          student_engagement?: string;
          status?: string;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      reviews: {
        Row: {
          id: string;
          schedule_id: string;
          student_id: string;
          tutor_id: string;
          parent_id: string;
          rating: number;
          comment: string | null;
          is_anonymous: boolean;
          reply: string | null;
          replied_at: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          schedule_id: string;
          student_id: string;
          tutor_id: string;
          parent_id: string;
          rating: number;
          comment?: string | null;
          is_anonymous?: boolean;
          reply?: string | null;
          replied_at?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          schedule_id?: string;
          student_id?: string;
          tutor_id?: string;
          parent_id?: string;
          rating?: number;
          comment?: string | null;
          is_anonymous?: boolean;
          reply?: string | null;
          replied_at?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tutor_earnings: {
        Row: {
          id: string;
          tutor_id: string;
          schedule_id: string | null;
          amount: number;
          type: string;
          status: string;
          description: string | null;
          released_at: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tutor_id: string;
          schedule_id?: string | null;
          amount: number;
          type?: string;
          status?: string;
          description?: string | null;
          released_at?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tutor_id?: string;
          schedule_id?: string | null;
          amount?: number;
          type?: string;
          status?: string;
          description?: string | null;
          released_at?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      withdrawals: {
        Row: {
          id: string;
          tutor_id: string;
          amount: number;
          bank_name: string;
          bank_account_number: string;
          bank_account_name: string;
          status: string;
          rejection_reason: string | null;
          transaction_proof: string | null;
          requested_at: string;
          processed_by: string | null;
          processed_at: string | null;
          paid_at: string | null;
          notes: string | null;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tutor_id: string;
          amount: number;
          bank_name: string;
          bank_account_number: string;
          bank_account_name: string;
          status?: string;
          rejection_reason?: string | null;
          transaction_proof?: string | null;
          requested_at?: string;
          processed_by?: string | null;
          processed_at?: string | null;
          paid_at?: string | null;
          notes?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tutor_id?: string;
          amount?: number;
          bank_name?: string;
          bank_account_number?: string;
          bank_account_name?: string;
          status?: string;
          rejection_reason?: string | null;
          transaction_proof?: string | null;
          requested_at?: string;
          processed_by?: string | null;
          processed_at?: string | null;
          paid_at?: string | null;
          notes?: string | null;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          data: Record<string, unknown>;
          is_read: boolean;
          read_at: string | null;
          action_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          data?: Record<string, unknown>;
          is_read?: boolean;
          read_at?: string | null;
          action_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          message?: string;
          data?: Record<string, unknown>;
          is_read?: boolean;
          read_at?: string | null;
          action_url?: string | null;
          created_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          old_values: Record<string, unknown> | null;
          new_values: Record<string, unknown> | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          old_values?: Record<string, unknown> | null;
          new_values?: Record<string, unknown> | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          old_values?: Record<string, unknown> | null;
          new_values?: Record<string, unknown> | null;
          ip_address?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
      };
      cms_sections: {
        Row: {
          id: string;
          name: string;
          slug: string;
          type: string;
          content: Record<string, unknown>;
          styles: Record<string, unknown>;
          order_index: number;
          is_active: boolean;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          type: string;
          content?: Record<string, unknown>;
          styles?: Record<string, unknown>;
          order_index?: number;
          is_active?: boolean;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          type?: string;
          content?: Record<string, unknown>;
          styles?: Record<string, unknown>;
          order_index?: number;
          is_active?: boolean;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      system_settings: {
        Row: {
          id: string;
          key: string;
          value: string | null;
          description: string | null;
          type: string;
          is_public: boolean;
          created_by: string | null;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value?: string | null;
          description?: string | null;
          type?: string;
          is_public?: boolean;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          value?: string | null;
          description?: string | null;
          type?: string;
          is_public?: boolean;
          created_by?: string | null;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: {
      approve_payment: {
        Args: {
          p_payment_id: string;
          p_verified_by: string;
        };
        Returns: Record<string, unknown>;
      };
      reject_payment: {
        Args: {
          p_payment_id: string;
          p_rejected_by: string;
          p_reason: string;
        };
        Returns: Record<string, unknown>;
      };
      check_schedule_conflict: {
        Args: {
          p_tutor_id: string;
          p_date: string;
          p_start_time: string;
          p_end_time: string;
          p_exclude_schedule_id?: string | null;
        };
        Returns: boolean;
      };
      complete_lesson: {
        Args: {
          p_schedule_id: string;
          p_completed_by: string;
        };
        Returns: Record<string, unknown>;
      };
    };
    Enums: Record<string, never>;
  };
};
