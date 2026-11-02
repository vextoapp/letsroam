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
      campsite_votes: {
        Row: {
          choice: string
          crew_id: string
          voted_at: string
        }
        Insert: {
          choice: string
          crew_id: string
          voted_at?: string
        }
        Update: {
          choice?: string
          crew_id?: string
          voted_at?: string
        }
        Relationships: []
      }
      checks: {
        Row: {
          done_at: string
          done_by: string
          item_id: string
          key: string
          list_key: string
          owner: string | null
        }
        Insert: {
          done_at?: string
          done_by: string
          item_id: string
          key: string
          list_key: string
          owner?: string | null
        }
        Update: {
          done_at?: string
          done_by?: string
          item_id?: string
          key?: string
          list_key?: string
          owner?: string | null
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount_cents: number
          category: string
          created_at: string
          day_id: string
          id: string
          label: string
          paid_by: string
        }
        Insert: {
          amount_cents?: number
          category?: string
          created_at?: string
          day_id: string
          id?: string
          label: string
          paid_by: string
        }
        Update: {
          amount_cents?: number
          category?: string
          created_at?: string
          day_id?: string
          id?: string
          label?: string
          paid_by?: string
        }
        Relationships: []
      }
      item_prices: {
        Row: {
          cents: number
          item_id: string
          key: string
          list_key: string
          set_by: string
          updated_at: string
        }
        Insert: {
          cents?: number
          item_id: string
          key: string
          list_key: string
          set_by: string
          updated_at?: string
        }
        Update: {
          cents?: number
          item_id?: string
          key?: string
          list_key?: string
          set_by?: string
          updated_at?: string
        }
        Relationships: []
      }
      notes: {
        Row: {
          author: string
          body: string
          created_at: string
          id: string
        }
        Insert: {
          author: string
          body: string
          created_at?: string
          id?: string
        }
        Update: {
          author?: string
          body?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      trip_ai_uses: {
        Row: {
          created_at: string
          id: number
          trip_id: string
        }
        Insert: {
          created_at?: string
          id?: number
          trip_id: string
        }
        Update: {
          created_at?: string
          id?: number
          trip_id?: string
        }
        Relationships: []
      }
      trip_checks: {
        Row: {
          done_at: string
          done_by: string
          item_key: string
          trip_id: string
        }
        Insert: {
          done_at?: string
          done_by: string
          item_key: string
          trip_id: string
        }
        Update: {
          done_at?: string
          done_by?: string
          item_key?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_checks_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_expenses: {
        Row: {
          amount_cents: number
          category: string
          created_at: string
          day_index: number
          id: string
          label: string
          paid_by: string
          trip_id: string
        }
        Insert: {
          amount_cents: number
          category?: string
          created_at?: string
          day_index?: number
          id?: string
          label: string
          paid_by: string
          trip_id: string
        }
        Update: {
          amount_cents?: number
          category?: string
          created_at?: string
          day_index?: number
          id?: string
          label?: string
          paid_by?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_expenses_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_notes: {
        Row: {
          author: string
          body: string
          created_at: string
          id: string
          trip_id: string
        }
        Insert: {
          author: string
          body: string
          created_at?: string
          id?: string
          trip_id: string
        }
        Update: {
          author?: string
          body?: string
          created_at?: string
          id?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_notes_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_settings: {
        Row: {
          booked: boolean
          chosen_site: string | null
          id: number
          updated_at: string
        }
        Insert: {
          booked?: boolean
          chosen_site?: string | null
          id?: number
          updated_at?: string
        }
        Update: {
          booked?: boolean
          chosen_site?: string | null
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      trip_votes: {
        Row: {
          choice: string
          member: string
          poll_id: string
          trip_id: string
        }
        Insert: {
          choice: string
          member: string
          poll_id: string
          trip_id: string
        }
        Update: {
          choice?: string
          member?: string
          poll_id?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_votes_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          brief: Json
          code_hash: string
          created_at: string
          creator_hash: string | null
          device_id: string | null
          id: string
          is_demo: boolean
          plan: Json | null
          title: string
          updated_at: string
          used_own_key: boolean
        }
        Insert: {
          brief?: Json
          code_hash: string
          created_at?: string
          creator_hash?: string | null
          device_id?: string | null
          id: string
          is_demo?: boolean
          plan?: Json | null
          title?: string
          updated_at?: string
          used_own_key?: boolean
        }
        Update: {
          brief?: Json
          code_hash?: string
          created_at?: string
          creator_hash?: string | null
          device_id?: string | null
          id?: string
          is_demo?: boolean
          plan?: Json | null
          title?: string
          updated_at?: string
          used_own_key?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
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
