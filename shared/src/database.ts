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
    PostgrestVersion: "17.2"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      categories: {
        Row: {
          id: number
          nom: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          nom: string
        }
        Update: {
          id?: never
          nom?: string
        }
        Relationships: []
      }
      communes: {
        Row: {
          id: number
          nom: string
          region_id: number
        }
        ComputedFields: never
        Insert: {
          id?: never
          nom: string
          region_id: number
        }
        Update: {
          id?: never
          nom?: string
          region_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "communes_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      device_tokens: {
        Row: {
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          token: string
          user_id: string
        }
        Update: {
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photos: {
        Row: {
          id: number
          listing_id: string
          ordre: number
          path: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          listing_id: string
          ordre?: number
          path: string
        }
        Update: {
          id?: never
          listing_id?: string
          ordre?: number
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          commune_id: number
          created_at: string
          date_disponibilite: string
          description: string | null
          expires_at: string
          id: string
          position: unknown
          prix: number
          product_id: number
          quantite: number
          seller_id: string
          statut: Database["public"]["Enums"]["statut_annonce"]
          titre: string
          unite: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commune_id: number
          created_at?: string
          date_disponibilite?: string
          description?: string | null
          expires_at?: string
          id?: string
          position?: unknown
          prix: number
          product_id: number
          quantite: number
          seller_id: string
          statut?: Database["public"]["Enums"]["statut_annonce"]
          titre: string
          unite: string
          updated_at?: string
        }
        Update: {
          commune_id?: number
          created_at?: string
          date_disponibilite?: string
          description?: string | null
          expires_at?: string
          id?: string
          position?: unknown
          prix?: number
          product_id?: number
          quantite?: number
          seller_id?: string
          statut?: Database["public"]["Enums"]["statut_annonce"]
          titre?: string
          unite?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_commune_id_fkey"
            columns: ["commune_id"]
            isOneToOne: false
            referencedRelation: "communes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          categorie_id: number
          id: number
          nom: string
          unite_defaut: string
        }
        ComputedFields: never
        Insert: {
          categorie_id: number
          id?: never
          nom: string
          unite_defaut?: string
        }
        Update: {
          categorie_id?: number
          id?: never
          nom?: string
          unite_defaut?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_categorie_id_fkey"
            columns: ["categorie_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_contacts: {
        Row: {
          telephone: string
          user_id: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          telephone: string
          user_id: string
          visible?: boolean
        }
        Update: {
          telephone?: string
          user_id?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profile_contacts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          commune_id: number | null
          created_at: string
          id: string
          nom: string
          photo_path: string | null
          verifie: boolean
        }
        ComputedFields: never
        Insert: {
          commune_id?: number | null
          created_at?: string
          id: string
          nom?: string
          photo_path?: string | null
          verifie?: boolean
        }
        Update: {
          commune_id?: number | null
          created_at?: string
          id?: string
          nom?: string
          photo_path?: string | null
          verifie?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profiles_commune_id_fkey"
            columns: ["commune_id"]
            isOneToOne: false
            referencedRelation: "communes"
            referencedColumns: ["id"]
          },
        ]
      }
      regions: {
        Row: {
          id: number
          nom: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          nom: string
        }
        Update: {
          id?: never
          nom?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: number
          listing_id: string
          motif: string
          statut: Database["public"]["Enums"]["statut_signalement"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          listing_id: string
          motif: string
          statut?: Database["public"]["Enums"]["statut_signalement"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          listing_id?: string
          motif?: string
          statut?: Database["public"]["Enums"]["statut_signalement"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          product_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          product_id: number
          user_id: string
        }
        Update: {
          product_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["role_utilisateur"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: Database["public"]["Enums"]["role_utilisateur"]
          user_id: string
        }
        Update: {
          role?: Database["public"]["Enums"]["role_utilisateur"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      price_stats: {
        Row: {
          mis_a_jour: string | null
          nb_annonces: number | null
          prix_max: number | null
          prix_min: number | null
          prix_moyen: number | null
          product_id: number | null
          region_id: number | null
          unite: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "communes_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      has_role: {
        Args: { roles: Database["public"]["Enums"]["role_utilisateur"][] }
        Returns: boolean
      }
      verifier_profil: {
        Args: { cible: string; valeur?: boolean }
        Returns: undefined
      }
    }
    Enums: {
      role_utilisateur:
        | "producteur"
        | "commercant"
        | "consommateur"
        | "moderateur"
        | "admin"
      statut_annonce: "active" | "vendue" | "retiree"
      statut_signalement: "ouvert" | "traite" | "rejete"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      role_utilisateur: [
        "producteur",
        "commercant",
        "consommateur",
        "moderateur",
        "admin",
      ],
      statut_annonce: ["active", "vendue", "retiree"],
      statut_signalement: ["ouvert", "traite", "rejete"],
    },
  },
} as const
