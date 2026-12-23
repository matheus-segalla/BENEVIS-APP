-- Fase 2: Escalabilidade de Banco de Dados, Índices de Performance, Integridade Referencial e Agregação Server-Side
-- Idempotente: pode ser executado diretamente no SQL Editor do Supabase.

-- ============================================================================
-- 1. Extensão pg_trgm para buscas ILIKE '%termo%' rápidas (sem sequential scan)
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_products_name_trgm
  ON public.products USING gin (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_customers_name_trgm
  ON public.customers USING gin (name gin_trgm_ops);

-- ============================================================================
-- 2. Índices B-tree em chaves estrangeiras e colunas de filtro/ordenação
-- ============================================================================
-- Products
CREATE INDEX IF NOT EXISTS idx_products_category_name
  ON public.products (category, name);

-- Orders & Order Items
CREATE INDEX IF NOT EXISTS idx_orders_created_at
  ON public.orders (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_order_date
  ON public.orders (order_date DESC);

CREATE INDEX IF NOT EXISTS idx_orders_customer_id
  ON public.orders (customer_id);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON public.order_items (order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_product_id
  ON public.order_items (product_id);

-- Budgets & Budget Items
CREATE INDEX IF NOT EXISTS idx_budgets_created_at
  ON public.budgets (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_budget_items_budget_id
  ON public.budget_items (budget_id);

CREATE INDEX IF NOT EXISTS idx_budget_items_product_id
  ON public.budget_items (product_id);

-- Receipts & Receipt Items
CREATE INDEX IF NOT EXISTS idx_receipts_created_at
  ON public.receipts (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_receipts_receipt_date
  ON public.receipts (receipt_date DESC);

CREATE INDEX IF NOT EXISTS idx_receipt_items_receipt_id
  ON public.receipt_items (receipt_id);

CREATE INDEX IF NOT EXISTS idx_receipt_items_product_id
  ON public.receipt_items (product_id);

-- Sales
CREATE INDEX IF NOT EXISTS idx_sales_created_at
  ON public.sales (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_sales_seller_created_at
  ON public.sales (seller, created_at DESC);

-- Accounts, Items, Payments & History
CREATE INDEX IF NOT EXISTS idx_accounts_created_at
  ON public.accounts (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_account_items_account_created_at
  ON public.account_items (account_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_account_items_product_id
  ON public.account_items (product_id);

CREATE INDEX IF NOT EXISTS idx_account_payments_account_date
  ON public.account_payments (account_id, data_pagamento DESC);

CREATE INDEX IF NOT EXISTS idx_account_history_customer_cleared
  ON public.account_history (customer_id, cleared_at DESC);

CREATE INDEX IF NOT EXISTS idx_account_history_account_id
  ON public.account_history (account_id);

-- ============================================================================
-- 3. Chave estrangeira faltante: account_items.product_id -> products(id)
-- Usa NOT VALID para não falhar caso exista algum registro legado órfão,
-- garantindo integridade referencial para todas as novas inserções/edições.
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'account_items_product_id_fkey'
      AND conrelid = 'public.account_items'::regclass
  ) THEN
    ALTER TABLE public.account_items
      ADD CONSTRAINT account_items_product_id_fkey
      FOREIGN KEY (product_id) REFERENCES public.products(id)
      ON DELETE SET NULL
      NOT VALID;
  END IF;
END $$;

-- ============================================================================
-- 4. RPC de agregação server-side para métricas executivas (escala sem limite de 1.000 linhas)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_dashboard_summary(
  p_start TIMESTAMPTZ DEFAULT NULL,
  p_end TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_sales_count BIGINT;
  v_sales_total NUMERIC;
  v_orders_count BIGINT;
  v_orders_total NUMERIC;
  v_receipts_count BIGINT;
  v_receipts_total NUMERIC;
  v_accounts_count BIGINT;
  v_accounts_outstanding NUMERIC;
BEGIN
  SELECT COUNT(*), COALESCE(ROUND(SUM(amount)::numeric, 2), 0)
  INTO v_sales_count, v_sales_total
  FROM public.sales
  WHERE (p_start IS NULL OR created_at >= p_start)
    AND (p_end IS NULL OR created_at <= p_end);

  SELECT COUNT(*), COALESCE(ROUND(SUM(total)::numeric, 2), 0)
  INTO v_orders_count, v_orders_total
  FROM public.orders
  WHERE (p_start IS NULL OR order_date >= p_start)
    AND (p_end IS NULL OR order_date <= p_end);

  SELECT COUNT(*), COALESCE(ROUND(SUM(total)::numeric, 2), 0)
  INTO v_receipts_count, v_receipts_total
  FROM public.receipts
  WHERE (p_start IS NULL OR receipt_date >= p_start)
    AND (p_end IS NULL OR receipt_date <= p_end);

  SELECT COUNT(*) FILTER (WHERE balance > 0), COALESCE(ROUND(SUM(GREATEST(balance, 0))::numeric, 2), 0)
  INTO v_accounts_count, v_accounts_outstanding
  FROM public.accounts;

  RETURN jsonb_build_object(
    'sales', jsonb_build_object('count', v_sales_count, 'value', v_sales_total),
    'orders', jsonb_build_object('count', v_orders_count, 'value', v_orders_total),
    'receipts', jsonb_build_object('count', v_receipts_count, 'value', v_receipts_total),
    'combined_total', ROUND((v_sales_total + v_orders_total + v_receipts_total)::numeric, 2),
    'accounts', jsonb_build_object('overdue_count', v_accounts_count, 'total_outstanding', v_accounts_outstanding)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_dashboard_summary(TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_dashboard_summary(TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;
