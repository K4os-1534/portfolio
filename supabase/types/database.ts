export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      audit_log: {
        Row: {
          actor: string | null;
          after_summary: Json | null;
          before_summary: Json | null;
          id: number;
          occurred_at: string;
          operation: string;
          table_name: string;
        };
        ComputedFields: never;
        Insert: {
          actor?: string | null;
          after_summary?: Json | null;
          before_summary?: Json | null;
          id?: never;
          occurred_at?: string;
          operation: string;
          table_name: string;
        };
        Update: {
          actor?: string | null;
          after_summary?: Json | null;
          before_summary?: Json | null;
          id?: never;
          occurred_at?: string;
          operation?: string;
          table_name?: string;
        };
        Relationships: [];
      };
      blog_cards: {
        Row: {
          cover_path: string | null;
          created_at: string;
          description: string;
          id: string;
          is_sample: boolean;
          motif: Database["public"]["Enums"]["writeup_motif"];
          published: boolean;
          sort_order: number;
          tag: string | null;
          title: string;
          updated_at: string;
          url: string;
        };
        ComputedFields: never;
        Insert: {
          cover_path?: string | null;
          created_at?: string;
          description: string;
          id?: string;
          is_sample?: boolean;
          motif?: Database["public"]["Enums"]["writeup_motif"];
          published?: boolean;
          sort_order?: number;
          tag?: string | null;
          title: string;
          updated_at?: string;
          url: string;
        };
        Update: {
          cover_path?: string | null;
          created_at?: string;
          description?: string;
          id?: string;
          is_sample?: boolean;
          motif?: Database["public"]["Enums"]["writeup_motif"];
          published?: boolean;
          sort_order?: number;
          tag?: string | null;
          title?: string;
          updated_at?: string;
          url?: string;
        };
        Relationships: [];
      };
      campaign_blog_cards: {
        Row: {
          blog_card_id: string;
          campaign_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          blog_card_id: string;
          campaign_id: string;
          updated_at?: string;
        };
        Update: {
          blog_card_id?: string;
          campaign_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaign_blog_cards_blog_card_id_fkey";
            columns: ["blog_card_id"];
            isOneToOne: false;
            referencedRelation: "blog_cards";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_blog_cards_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      campaign_tools: {
        Row: {
          campaign_id: string;
          tool_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          tool_id: string;
          updated_at?: string;
        };
        Update: {
          campaign_id?: string;
          tool_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaign_tools_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_tools_tool_id_fkey";
            columns: ["tool_id"];
            isOneToOne: false;
            referencedRelation: "tools";
            referencedColumns: ["id"];
          },
        ];
      };
      campaigns: {
        Row: {
          approach: string;
          id: string;
          impact: Database["public"]["Enums"]["impact_level"];
          is_public: boolean;
          is_sample: boolean;
          lessons: string | null;
          links: string[];
          objective: string;
          outcome: string;
          slug: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          approach: string;
          id?: string;
          impact: Database["public"]["Enums"]["impact_level"];
          is_public?: boolean;
          is_sample?: boolean;
          lessons?: string | null;
          links?: string[];
          objective: string;
          outcome: string;
          slug: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          approach?: string;
          id?: string;
          impact?: Database["public"]["Enums"]["impact_level"];
          is_public?: boolean;
          is_sample?: boolean;
          lessons?: string | null;
          links?: string[];
          objective?: string;
          outcome?: string;
          slug?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      certifications: {
        Row: {
          event: string | null;
          event_year: number | null;
          id: string;
          image_alt: string | null;
          image_path: string | null;
          is_public: boolean;
          is_sample: boolean;
          issued_on: string | null;
          issuer: string;
          kind: Database["public"]["Enums"]["certificate_kind"];
          name: string;
          platform: string | null;
          rank: number | null;
          sort_order: number;
          updated_at: string;
          verify_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          event?: string | null;
          event_year?: number | null;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          is_public?: boolean;
          is_sample?: boolean;
          issued_on?: string | null;
          issuer: string;
          kind: Database["public"]["Enums"]["certificate_kind"];
          name: string;
          platform?: string | null;
          rank?: number | null;
          sort_order?: number;
          updated_at?: string;
          verify_url?: string | null;
        };
        Update: {
          event?: string | null;
          event_year?: number | null;
          id?: string;
          image_alt?: string | null;
          image_path?: string | null;
          is_public?: boolean;
          is_sample?: boolean;
          issued_on?: string | null;
          issuer?: string;
          kind?: Database["public"]["Enums"]["certificate_kind"];
          name?: string;
          platform?: string | null;
          rank?: number | null;
          sort_order?: number;
          updated_at?: string;
          verify_url?: string | null;
        };
        Relationships: [];
      };
      ctf_events: {
        Row: {
          certificate_image_path: string | null;
          id: string;
          is_public: boolean;
          is_sample: boolean;
          name: string;
          platform: string | null;
          rank: number | null;
          team: string | null;
          updated_at: string;
          writeup_blog_card_id: string | null;
          year: number;
        };
        ComputedFields: never;
        Insert: {
          certificate_image_path?: string | null;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          name: string;
          platform?: string | null;
          rank?: number | null;
          team?: string | null;
          updated_at?: string;
          writeup_blog_card_id?: string | null;
          year: number;
        };
        Update: {
          certificate_image_path?: string | null;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          name?: string;
          platform?: string | null;
          rank?: number | null;
          team?: string | null;
          updated_at?: string;
          writeup_blog_card_id?: string | null;
          year?: number;
        };
        Relationships: [
          {
            foreignKeyName: "ctf_events_writeup_blog_card_id_fkey";
            columns: ["writeup_blog_card_id"];
            isOneToOne: false;
            referencedRelation: "blog_cards";
            referencedColumns: ["id"];
          },
        ];
      };
      cv_versions: {
        Row: {
          active: boolean;
          id: string;
          label: string;
          object_path: string;
          sha256: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          id?: string;
          label: string;
          object_path: string;
          sha256: string;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          id?: string;
          label?: string;
          object_path?: string;
          sha256?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      links: {
        Row: {
          email_fragments: string[] | null;
          id: string;
          is_public: boolean;
          is_sample: boolean;
          kind: string;
          label: string;
          updated_at: string;
          url: string | null;
        };
        ComputedFields: never;
        Insert: {
          email_fragments?: string[] | null;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          kind: string;
          label: string;
          updated_at?: string;
          url?: string | null;
        };
        Update: {
          email_fragments?: string[] | null;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          kind?: string;
          label?: string;
          updated_at?: string;
          url?: string | null;
        };
        Relationships: [];
      };
      profile: {
        Row: {
          avatar_path: string | null;
          id: string;
          is_public: boolean;
          is_sample: boolean;
          last_updated: string;
          motivation: string;
          origin: string;
          summary: string;
          tagline: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_path?: string | null;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          last_updated?: string;
          motivation: string;
          origin: string;
          summary: string;
          tagline: string;
          updated_at?: string;
        };
        Update: {
          avatar_path?: string | null;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          last_updated?: string;
          motivation?: string;
          origin?: string;
          summary?: string;
          tagline?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      skills: {
        Row: {
          confidence: number;
          evidence_note: string;
          id: string;
          is_public: boolean;
          is_sample: boolean;
          name: string;
          sort_order: number;
          tactic: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          confidence: number;
          evidence_note: string;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          name: string;
          sort_order?: number;
          tactic: string;
          updated_at?: string;
        };
        Update: {
          confidence?: number;
          evidence_note?: string;
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          name?: string;
          sort_order?: number;
          tactic?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tools: {
        Row: {
          changelog: string[];
          demo_media_path: string | null;
          features: string[];
          id: string;
          is_public: boolean;
          is_sample: boolean;
          language: string;
          long_description_md: string;
          name: string;
          purpose: string;
          repo_url: string | null;
          requirements: string[];
          slug: string;
          status: string;
          updated_at: string;
          usage_example: string | null;
        };
        ComputedFields: never;
        Insert: {
          changelog?: string[];
          demo_media_path?: string | null;
          features?: string[];
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          language: string;
          long_description_md: string;
          name: string;
          purpose: string;
          repo_url?: string | null;
          requirements?: string[];
          slug: string;
          status: string;
          updated_at?: string;
          usage_example?: string | null;
        };
        Update: {
          changelog?: string[];
          demo_media_path?: string | null;
          features?: string[];
          id?: string;
          is_public?: boolean;
          is_sample?: boolean;
          language?: string;
          long_description_md?: string;
          name?: string;
          purpose?: string;
          repo_url?: string | null;
          requirements?: string[];
          slug?: string;
          status?: string;
          updated_at?: string;
          usage_example?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      consume_rate_limit: {
        Args: { key_hash: string; max_hits: number; window_seconds: number };
        Returns: boolean;
      };
      hide_sample_content: { Args: Record<PropertyKey, never>; Returns: number };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_admin_identity: { Args: Record<PropertyKey, never>; Returns: boolean };
      publish_cv: { Args: { version: string }; Returns: undefined };
      reorder_certificates: { Args: { ordered: string[] }; Returns: undefined };
      reorder_writeups: {
        Args: { ordered: string[]; versions: string[] };
        Returns: {
          cover_path: string | null;
          created_at: string;
          description: string;
          id: string;
          is_sample: boolean;
          motif: Database["public"]["Enums"]["writeup_motif"];
          published: boolean;
          sort_order: number;
          tag: string | null;
          title: string;
          updated_at: string;
          url: string;
        }[];
        SetofOptions: {
          from: "*";
          to: "blog_cards";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      replace_campaign_links: {
        Args: { campaign: string; cards: string[]; tools: string[] };
        Returns: undefined;
      };
      restore_portfolio: { Args: { content: Json }; Returns: undefined };
    };
    Enums: {
      certificate_kind: "professional" | "ctf";
      impact_level: "low" | "medium" | "high";
      writeup_motif: "notebook" | "terminal" | "lens";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      certificate_kind: ["professional", "ctf"],
      impact_level: ["low", "medium", "high"],
      writeup_motif: ["notebook", "terminal", "lens"],
    },
  },
} as const;
