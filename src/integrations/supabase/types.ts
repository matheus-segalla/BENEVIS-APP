export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      account_history: {
        Row: {
          account_id: string
          balance_before: number
          cleared_at: string
          customer_id: string
          id: string
          items: Json
          payments: Json
          total_paid: number
        }
        Insert: {
          account_id: string
          balance_before: number
          cleared_at?: string
          customer_id: string
          id?: string
          items: Json
          payments: Json
          total_paid: number
        }
        Update: {
          account_id?: string
          balance_before?: number
          cleared_at?: string
          customer_id?: string
          id?: string
          items?: Json
          payments?: Json
          total_paid?: number
        }
        Relationships: [
          {
            foreignKeyName: "account_history_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_history_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      account_items: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          description: string
          id: string
          product_id: string | null
          quantity: number | null
          retirada_em: string | null
          retirada_por: string | null
          type: string
          unit_price: number | null
        }
        Insert: {
          account_id: string
          amount: number
          created_at?: string
          description: string
          id?: string
          product_id?: string | null
          quantity?: number | null
          retirada_em?: string | null
          retirada_por?: string | null
          type: string
          unit_price?: number | null
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          description?: string
          id?: string
          product_id?: string | null
          quantity?: number | null
          retirada_em?: string | null
          retirada_por?: string | null
          type?: string
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "account_items_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      account_payments: {
        Row: {
          account_id: string | null
          data_pagamento: string | null
          id: string
          valor_pago: number
        }
        Insert: {
          account_id?: string | null
          data_pagamento?: string | null
          id?: string
          valor_pago: number
        }
        Update: {
          account_id?: string | null
          data_pagamento?: string | null
          id?: string
          valor_pago?: number
        }
        Relationships: [
          {
            foreignKeyName: "account_payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      accounts: {
        Row: {
          balance: number
          created_at: string
          customer_id: string
          id: string
          total_abatido: number
        }
        Insert: {
          balance?: number
          created_at?: string
          customer_id: string
          id?: string
          total_abatido?: number
        }
        Update: {
          balance?: number
          created_at?: string
          customer_id?: string
          id?: string
          total_abatido?: number
        }
        Relationships: [
          {
            foreignKeyName: "accounts_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_items: {
        Row: {
          budget_id: string
          created_at: string | null
          id: string
          observation: string | null
          product_id: string
          quantity: number
          unit_price: number
        }
        Insert: {
          budget_id: string
          created_at?: string | null
          id?: string
          observation?: string | null
          product_id: string
          quantity: number
          unit_price: number
        }
        Update: {
          budget_id?: string
          created_at?: string | null
          id?: string
          observation?: string | null
          product_id?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "budget_items_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          converted_order_id: string | null
          created_at: string | null
          customer_address: string
          customer_name: string
          customer_phone: string
          id: string
          observations: string | null
          order_date: string
          seller: Database["public"]["Enums"]["seller"] | null
          status: string
          total: number
          validity_date: string
        }
        Insert: {
          created_at?: string | null
          customer_address: string
          customer_name: string
          customer_phone: string
          id?: string
          observations?: string | null
          order_date: string
          seller?: Database["public"]["Enums"]["seller"] | null
          total: number
          validity_date: string
        }
        Update: {
          created_at?: string | null
          customer_address?: string
          customer_name?: string
          customer_phone?: string
          id?: string
          observations?: string | null
          order_date?: string
          seller?: Database["public"]["Enums"]["seller"] | null
          total?: number
          validity_date?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          created_at: string
          id: string
          name: string
          phone: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          observation: string | null
          order_id: string
          product_id: string
          quantity: number
          subtotal: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          observation?: string | null
          order_id: string
          product_id: string
          quantity: number
          subtotal: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          observation?: string | null
          order_id?: string
          product_id?: string
          quantity?: number
          subtotal?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          customer: Json | null
          customer_id: string | null
          discount: number | null
          id: string
          observation: string | null
          order_date: string
          seller: Database["public"]["Enums"]["seller"] | null
          total: number
        }
        Insert: {
          created_at?: string
          customer?: Json | null
          customer_id?: string | null
          discount?: number | null
          id?: string
          observation?: string | null
          order_date?: string
          seller?: Database["public"]["Enums"]["seller"] | null
          total?: number
        }
        Update: {
          created_at?: string
          customer?: Json | null
          customer_id?: string | null
          discount?: number | null
          id?: string
          observation?: string | null
          order_date?: string
          seller?: Database["public"]["Enums"]["seller"] | null
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string
          created_at: string
          id: string
          image_url: string | null
          name: string
          price: number
          unit: string
        }
        Insert: {
          category: string
          created_at?: string
          id?: string
          image_url?: string | null
          name: string
          price: number
          unit: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          unit?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          username: string
        }
        Insert: {
          created_at?: string
          id: string
          username: string
        }
        Update: {
          created_at?: string
          id?: string
          username?: string
        }
        Relationships: []
      }
      receipt_items: {
        Row: {
          created_at: string
          id: string
          observation: string | null
          product_id: string
          quantity: number
          receipt_id: string
          subtotal: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          observation?: string | null
          product_id: string
          quantity: number
          receipt_id: string
          subtotal: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          observation?: string | null
          product_id?: string
          quantity?: number
          receipt_id?: string
          subtotal?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "receipt_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receipt_items_receipt_id_fkey"
            columns: ["receipt_id"]
            isOneToOne: false
            referencedRelation: "receipts"
            referencedColumns: ["id"]
          },
        ]
      }
      receipts: {
        Row: {
          client_address: string | null
          client_name: string | null
          client_phone: string | null
          created_at: string
          discount: number | null
          id: string
          observation: string | null
          receipt_date: string
          seller: Database["public"]["Enums"]["seller"] | null
          total: number
        }
        Insert: {
          client_address?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          discount?: number | null
          id?: string
          observation?: string | null
          receipt_date?: string
          seller?: Database["public"]["Enums"]["seller"] | null
          total?: number
        }
        Update: {
          client_address?: string | null
          client_name?: string | null
          client_phone?: string | null
          created_at?: string
          discount?: number | null
          id?: string
          observation?: string | null
          receipt_date?: string
          seller?: Database["public"]["Enums"]["seller"] | null
          total?: number
        }
        Relationships: []
      }
      sales: {
        Row: {
          amount: number
          created_at: string
          id: string
          seller: Database["public"]["Enums"]["seller"]
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          seller: Database["public"]["Enums"]["seller"]
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          seller?: Database["public"]["Enums"]["seller"]
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_account_item: {
        Args: {
          customer_id_param: string
          description_param: string
          amount_param: number
          type_param: string
          product_id_param?: string
          quantity_param?: number
          unit_price_param?: number
          retirada_por_param?: string
        }
        Returns: boolean
      }
      add_account_items_batch: {
        Args: {
          p_customer_id: string
          p_items: Json
        }
        Returns: boolean
      }
      add_account_payment: {
        Args: { account_id_param: string; payment_amount: number }
        Returns: boolean
      }
      clear_account_atomic: {
        Args: { p_account_id: string }
        Returns: boolean
      }
      convert_budget_to_order: {
        Args: { p_budget_id: string; p_customer_id: string }
        Returns: string
      }
      create_budget_with_items: {
        Args: {
          p_customer_name: string
          p_customer_phone: string
          p_customer_address: string
          p_order_date: string
          p_validity_date: string
          p_observations: string | null
          p_seller: Database["public"]["Enums"]["seller"] | null
          p_total: number
          p_items: Json
        }
        Returns: string
      }
      create_order_with_items: {
        Args: {
          p_customer_id: string | null
          p_customer: Json | null
          p_order_date: string
          p_total: number
          p_discount: number | null
          p_observation: string | null
          p_seller: Database["public"]["Enums"]["seller"]
          p_items: Json
        }
        Returns: string
      }
      create_receipt_with_items: {
        Args: {
          p_client_name: string | null
          p_client_phone: string | null
          p_client_address: string | null
          p_receipt_date: string
          p_total: number
          p_discount: number | null
          p_observation: string | null
          p_seller: Database["public"]["Enums"]["seller"]
          p_items: Json
        }
        Returns: string
      }
      delete_account_atomic: {
        Args: { p_account_id: string }
        Returns: boolean
      }
      delete_account_item_atomic: {
        Args: { p_item_id: string }
        Returns: boolean
      }
      delete_budget_atomic: {
        Args: { p_budget_id: string }
        Returns: boolean
      }
      delete_order_atomic: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      delete_receipt_atomic: {
        Args: { p_receipt_id: string }
        Returns: boolean
      }
      get_account_payments: {
        Args: { account_id_param: string }
        Returns: {
          id: string
          data_pagamento: string
          valor_pago: number
        }[]
      }
      get_dashboard_summary: {
        Args: {
          p_start?: string | null
          p_end?: string | null
        }
        Returns: Json
      }
      remove_account_payment: {
        Args: { payment_id_param: string }
        Returns: boolean
      }
      remove_account_payment_by_account: {
        Args: { account_id_param: string }
        Returns: boolean
      }
      update_account_item_atomic: {
        Args: {
          p_item_id: string
          p_quantity: number
          p_unit_price: number
          p_retirada_por: string | null
        }
        Returns: boolean
      }
      update_budget_with_items: {
        Args: {
          p_budget_id: string
          p_customer_name: string
          p_customer_phone: string
          p_customer_address: string
          p_order_date: string
          p_validity_date: string
          p_observations: string | null
          p_seller: Database["public"]["Enums"]["seller"] | null
          p_total: number
          p_items: Json
        }
        Returns: boolean
      }
      update_order_with_items: {
        Args: {
          p_order_id: string
          p_customer_id: string | null
          p_customer: Json | null
          p_order_date: string
          p_total: number
          p_discount: number | null
          p_observation: string | null
          p_seller: Database["public"]["Enums"]["seller"]
          p_items: Json
        }
        Returns: boolean
      }
      update_receipt_with_items: {
        Args: {
          p_receipt_id: string
          p_client_name: string | null
          p_client_phone: string | null
          p_client_address: string | null
          p_total: number
          p_discount: number | null
          p_observation: string | null
          p_seller: Database["public"]["Enums"]["seller"]
          p_items: Json
        }
        Returns: boolean
      }
    }
    Enums: {
      seller: "matheus" | "marcos" | "vinicius" | "alexandre"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      seller: ["matheus", "marcos", "vinicius", "alexandre"],
    },
  },
} as const
