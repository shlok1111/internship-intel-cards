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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      card_reports: {
        Row: {
          card_key: string
          created_at: string
          id: string
          note: string | null
          reason: string
          reviewed: boolean
        }
        ComputedFields: never
        Insert: {
          card_key: string
          created_at?: string
          id?: string
          note?: string | null
          reason: string
          reviewed?: boolean
        }
        Update: {
          card_key?: string
          created_at?: string
          id?: string
          note?: string | null
          reason?: string
          reviewed?: boolean
        }
        Relationships: []
      }
      pulse_answers: {
        Row: {
          card_key: string | null
          company: string
          created_at: string
          first_two_weeks: string[]
          id: string
          is_sample: boolean
          judged_on: string[]
          ppo: string
          prep_needed: string[]
          prep_not_needed: string[]
          role: string
        }
        ComputedFields: never
        Insert: {
          card_key?: never
          company: string
          created_at?: string
          first_two_weeks?: string[]
          id?: string
          is_sample?: boolean
          judged_on?: string[]
          ppo?: string
          prep_needed?: string[]
          prep_not_needed?: string[]
          role: string
        }
        Update: {
          card_key?: never
          company?: string
          created_at?: string
          first_two_weeks?: string[]
          id?: string
          is_sample?: boolean
          judged_on?: string[]
          ppo?: string
          prep_needed?: string[]
          prep_not_needed?: string[]
          role?: string
        }
        Relationships: []
      }
      pulse_responses: {
        Row: {
          card_key: string
          company: string
          created_at: string
          first_two_weeks: string[]
          id: string
          is_sample: boolean
          judged_on: string[]
          prep_needed: string[]
          prep_not_needed: string[]
          role: string
        }
        ComputedFields: never
        Insert: {
          card_key: string
          company: string
          created_at?: string
          first_two_weeks?: string[]
          id?: string
          is_sample?: boolean
          judged_on?: string[]
          prep_needed?: string[]
          prep_not_needed?: string[]
          role: string
        }
        Update: {
          card_key?: string
          company?: string
          created_at?: string
          first_two_weeks?: string[]
          id?: string
          is_sample?: boolean
          judged_on?: string[]
          prep_needed?: string[]
          prep_not_needed?: string[]
          role?: string
        }
        Relationships: []
      }
    }
    Views: {
      visible_pulse_answers: {
        Row: {
          card_key: string | null
          company: string | null
          created_at: string | null
          first_two_weeks: string[] | null
          id: string | null
          is_sample: boolean | null
          judged_on: string[] | null
          ppo: string | null
          prep_needed: string[] | null
          prep_not_needed: string[] | null
          role: string | null
        }
        ComputedFields: never
        Insert: {
          card_key?: string | null
          company?: string | null
          created_at?: string | null
          first_two_weeks?: string[] | null
          id?: string | null
          is_sample?: boolean | null
          judged_on?: string[] | null
          ppo?: string | null
          prep_needed?: string[] | null
          prep_not_needed?: string[] | null
          role?: string | null
        }
        Update: {
          card_key?: string | null
          company?: string | null
          created_at?: string | null
          first_two_weeks?: string[] | null
          id?: string | null
          is_sample?: boolean | null
          judged_on?: string[] | null
          ppo?: string | null
          prep_needed?: string[] | null
          prep_not_needed?: string[] | null
          role?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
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
