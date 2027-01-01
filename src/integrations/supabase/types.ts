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
      access_codes: {
        Row: {
          cancelled_at: string | null
          code_hash: string
          created_at: string
          created_by: string
          id: string
          months: number
          note: string
          redeemed_at: string | null
          redeemed_by: string | null
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          code_hash: string
          created_at?: string
          created_by?: string
          id?: string
          months?: number
          note?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
        }
        Update: {
          cancelled_at?: string | null
          code_hash?: string
          created_at?: string
          created_by?: string
          id?: string
          months?: number
          note?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
        }
        Relationships: []
      }
      content_overrides: {
        Row: {
          body: string | null
          deleted: boolean
          key: string
          kind: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          revised_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          deleted?: boolean
          key: string
          kind: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          revised_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          body?: string | null
          deleted?: boolean
          key?: string
          kind?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          revised_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      emq_attempts: {
        Row: {
          created_at: string
          id: string
          keys: NonNullable<Json>
          picks: NonNullable<Json>
          question_type: string
          score: number
          set_id: string
          topic: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          keys?: NonNullable<Json>
          picks?: NonNullable<Json>
          question_type?: string
          score?: number
          set_id: string
          topic?: string
          total?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          keys?: NonNullable<Json>
          picks?: NonNullable<Json>
          question_type?: string
          score?: number
          set_id?: string
          topic?: string
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      exemplar_station_attempts: {
        Row: {
          id: string
          revision: number
          state: NonNullable<Json>
          station_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id: string
          revision?: number
          state: NonNullable<Json>
          station_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          revision?: number
          state?: NonNullable<Json>
          station_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      free_access: {
        Row: {
          code_id: string | null
          ends_at: string
          id: string
          starts_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_id?: string | null
          ends_at: string
          id?: string
          starts_at?: string
          user_id: string
        }
        Update: {
          code_id?: string | null
          ends_at?: string
          id?: string
          starts_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "free_access_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "access_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_pictures: {
        Row: {
          attribution: string
          caption: string
          guide_slug: string
          heading: string
          object_path: string
          slot_id: string
          updated_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          attribution: string
          caption: string
          guide_slug: string
          heading: string
          object_path: string
          slot_id: string
          updated_at?: string
          uploaded_by?: string
        }
        Update: {
          attribution?: string
          caption?: string
          guide_slug?: string
          heading?: string
          object_path?: string
          slot_id?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: []
      }
      hub_projects: {
        Row: {
          coming_soon: boolean
          created_at: string
          description: string
          hidden: boolean
          id: string
          image_url: string
          sort_order: number
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          coming_soon?: boolean
          created_at?: string
          description?: string
          hidden?: boolean
          id?: string
          image_url?: string
          sort_order?: number
          title: string
          updated_at?: string
          url?: string
        }
        Update: {
          coming_soon?: boolean
          created_at?: string
          description?: string
          hidden?: boolean
          id?: string
          image_url?: string
          sort_order?: number
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      picture_edit_requests: {
        Row: {
          aspects: string[]
          created_at: string
          created_by: string
          id: string
          instruction: string
          page_path: string
          picture_url: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aspects?: string[]
          created_at?: string
          created_by?: string
          id?: string
          instruction: string
          page_path: string
          picture_url: string
          status?: string
          updated_at?: string
        }
        Update: {
          aspects?: string[]
          created_at?: string
          created_by?: string
          id?: string
          instruction?: string
          page_path?: string
          picture_url?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      picture_overrides: {
        Row: {
          action: string
          caption: string | null
          id: string
          object_path: string | null
          page_path: string
          picture_key: string
          updated_at: string
          updated_by: string
        }
        ComputedFields: never
        Insert: {
          action: string
          caption?: string | null
          id?: string
          object_path?: string | null
          page_path: string
          picture_key: string
          updated_at?: string
          updated_by?: string
        }
        Update: {
          action?: string
          caption?: string | null
          id?: string
          object_path?: string | null
          page_path?: string
          picture_key?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      policy_consents: {
        Row: {
          accepted_at: string
          id: string
          policy: string
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          id?: string
          policy?: string
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          id?: string
          policy?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      presentation_review_log: {
        Row: {
          author_id: string | null
          changes: string
          created_at: string
          follow_up: string
          follow_up_due: string | null
          id: string
          presentation_number: string
          reviewed_on: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          changes?: string
          created_at?: string
          follow_up?: string
          follow_up_due?: string | null
          id?: string
          presentation_number: string
          reviewed_on?: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          changes?: string
          created_at?: string
          follow_up?: string
          follow_up_due?: string | null
          id?: string
          presentation_number?: string
          reviewed_on?: string
          updated_at?: string
        }
        Relationships: []
      }
      sign_additions: {
        Row: {
          appearance: string
          created_at: string
          created_by: string
          hidden: boolean
          id: string
          meaning: string
          name: string
          page_slug: string
          section_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appearance?: string
          created_at?: string
          created_by: string
          hidden?: boolean
          id?: string
          meaning?: string
          name: string
          page_slug: string
          section_id: string
          updated_at?: string
        }
        Update: {
          appearance?: string
          created_at?: string
          created_by?: string
          hidden?: boolean
          id?: string
          meaning?: string
          name?: string
          page_slug?: string
          section_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_status: {
        Row: {
          id: string
          message: string
          offline: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          message?: string
          offline?: boolean
          updated_at?: string
        }
        Update: {
          id?: string
          message?: string
          offline?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      source_book_reviews: {
        Row: {
          after_override: string
          applied_at: string
          approved_findings: NonNullable<Json>
          before_override: string | null
          id: string
          kind: string
          owner_id: string
          rolled_back_at: string | null
          sheet_key: string
          source_metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          after_override: string
          applied_at: string
          approved_findings: NonNullable<Json>
          before_override?: string | null
          id?: string
          kind: string
          owner_id: string
          rolled_back_at?: string | null
          sheet_key: string
          source_metadata: NonNullable<Json>
        }
        Update: {
          after_override?: string
          applied_at?: string
          approved_findings?: NonNullable<Json>
          before_override?: string | null
          id?: string
          kind?: string
          owner_id?: string
          rolled_back_at?: string | null
          sheet_key?: string
          source_metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          product_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id: string
          product_id: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          product_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_editor: { Args: { _email: string }; Returns: undefined }
      apply_source_book_review: {
        Args: {
          _expected_body: string
          _expected_updated_at: string
          _findings: Json
          _key: string
          _kind: string
          _metadata: Json
          _new_body: string
        }
        Returns: string
      }
      cancel_access_code: { Args: { _id: string }; Returns: undefined }
      create_access_code: {
        Args: { _months: number; _note: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_editor: { Args: { _uid: string }; Returns: boolean }
      list_editors: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          user_id: string
        }[]
      }
      redeem_access_code: { Args: { _code: string }; Returns: string }
      remove_editor: { Args: { _uid: string }; Returns: undefined }
      undo_source_book_review: { Args: { _id: string }; Returns: undefined }
      withdrawn_overrides: {
        Args: { _kind?: string }
        Returns: {
          key: string
          kind: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
