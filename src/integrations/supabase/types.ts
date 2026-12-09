export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          author: string
          category: string
          content: NonNullable<Json>
          cover_alt: string
          cover_image: string
          created_at: string
          cta_body: string
          cta_enabled: boolean
          cta_heading: string
          cta_label: string
          cta_link: string
          excerpt: string
          id: string
          published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          author?: string
          category?: string
          content?: NonNullable<Json>
          cover_alt?: string
          cover_image?: string
          created_at?: string
          cta_body?: string
          cta_enabled?: boolean
          cta_heading?: string
          cta_label?: string
          cta_link?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
          view_count?: number
        }
        Update: {
          author?: string
          category?: string
          content?: NonNullable<Json>
          cover_alt?: string
          cover_image?: string
          created_at?: string
          cta_body?: string
          cta_enabled?: boolean
          cta_heading?: string
          cta_label?: string
          cta_link?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          view_count?: number
        }
        Relationships: []
      }
      consultation_enquiries: {
        Row: {
          created_at: string
          email: string
          emailed: boolean
          id: string
          learner_stage: string | null
          message: string
          name: string
          phone: string | null
          preferred_times: string | null
          subject_focus: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          emailed?: boolean
          id?: string
          learner_stage?: string | null
          message: string
          name: string
          phone?: string | null
          preferred_times?: string | null
          subject_focus?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          emailed?: boolean
          id?: string
          learner_stage?: string | null
          message?: string
          name?: string
          phone?: string | null
          preferred_times?: string | null
          subject_focus?: string | null
        }
        Relationships: []
      }
      curriculum_topics: {
        Row: {
          created_at: string
          exam_board: string
          higher_only: boolean
          id: string
          subject: string
          title: string
          topic_order: number
          triple_only: boolean
          updated_at: string
          year_group: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_board?: string
          higher_only?: boolean
          id?: string
          subject: string
          title: string
          topic_order?: number
          triple_only?: boolean
          updated_at?: string
          year_group?: string
        }
        Update: {
          created_at?: string
          exam_board?: string
          higher_only?: boolean
          id?: string
          subject?: string
          title?: string
          topic_order?: number
          triple_only?: boolean
          updated_at?: string
          year_group?: string
        }
        Relationships: []
      }
      interactive_labs: {
        Row: {
          created_at: string
          id: string
          lab_order: number
          published: boolean
          simulation_html: string
          slug: string
          stages: string[]
          subjects: string[]
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lab_order?: number
          published?: boolean
          simulation_html: string
          slug: string
          stages?: string[]
          subjects?: string[]
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          lab_order?: number
          published?: boolean
          simulation_html?: string
          slug?: string
          stages?: string[]
          subjects?: string[]
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      revision_cards: {
        Row: {
          back: string
          created_at: string
          exam_boards: string[]
          front: string
          higher_only: boolean
          hint: string
          id: string
          image: string
          published: boolean
          subjects: string[]
          topics: string[]
          triple_only: boolean
          updated_at: string
          year_group: string
        }
        ComputedFields: never
        Insert: {
          back?: string
          created_at?: string
          exam_boards?: string[]
          front?: string
          higher_only?: boolean
          hint?: string
          id?: string
          image?: string
          published?: boolean
          subjects?: string[]
          topics?: string[]
          triple_only?: boolean
          updated_at?: string
          year_group?: string
        }
        Update: {
          back?: string
          created_at?: string
          exam_boards?: string[]
          front?: string
          higher_only?: boolean
          hint?: string
          id?: string
          image?: string
          published?: boolean
          subjects?: string[]
          topics?: string[]
          triple_only?: boolean
          updated_at?: string
          year_group?: string
        }
        Relationships: []
      }
      student_lesson_progress: {
        Row: {
          completed_at: string | null
          id: string
          state: string
          student_id: string
          updated_at: string
          worksheet_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          state?: string
          student_id: string
          updated_at?: string
          worksheet_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          state?: string
          student_id?: string
          updated_at?: string
          worksheet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_lesson_progress_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          active: boolean
          code: string
          created_at: string
          email: string
          id: string
          last_seen_at: string | null
          modules: string[]
          name: string
          notes: string
          parent_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          email?: string
          id?: string
          last_seen_at?: string | null
          modules?: string[]
          name: string
          notes?: string
          parent_name?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          email?: string
          id?: string
          last_seen_at?: string | null
          modules?: string[]
          name?: string
          notes?: string
          parent_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      worksheets: {
        Row: {
          blocks: NonNullable<Json>
          chapter_title: string
          created_at: string
          description: string
          estimated_minutes: number
          exam_boards: string[]
          id: string
          lesson_number: string
          lesson_order: number
          published: boolean
          science_types: string[]
          slug: string
          sub_topic: string
          subject: string
          subjects: string[]
          tiers: string[]
          title: string
          updated_at: string
          year_group: string
        }
        ComputedFields: never
        Insert: {
          blocks?: NonNullable<Json>
          chapter_title?: string
          created_at?: string
          description?: string
          estimated_minutes?: number
          exam_boards?: string[]
          id?: string
          lesson_number?: string
          lesson_order?: number
          published?: boolean
          science_types?: string[]
          slug?: string
          sub_topic?: string
          subject?: string
          subjects?: string[]
          tiers?: string[]
          title: string
          updated_at?: string
          year_group?: string
        }
        Update: {
          blocks?: NonNullable<Json>
          chapter_title?: string
          created_at?: string
          description?: string
          estimated_minutes?: number
          exam_boards?: string[]
          id?: string
          lesson_number?: string
          lesson_order?: number
          published?: boolean
          science_types?: string[]
          slug?: string
          sub_topic?: string
          subject?: string
          subjects?: string[]
          tiers?: string[]
          title?: string
          updated_at?: string
          year_group?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      increment_blog_view: { Args: { _slug: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
