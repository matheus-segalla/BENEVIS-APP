-- Fase 1: Integridade Financeira, Hardening de RPCs (totais server-side, ordem de locks anti-deadlock)
-- e transações atômicas completas para Orçamentos, Recibos, Pedidos e Crediário.
-- Idempotente: pode ser executado diretamente no SQL Editor do Supabase.

-- ============================================================================
-- 1. Hardening da trigger handle_new_user (fixa search_path)
-- ============================================================================
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'handle_new_user'
  ) THEN
    EXECUTE 'ALTER FUNCTION public.handle_new_user() SET search_path = ''''';
  END IF;
END $$;

-- ============================================================================
-- 2. Pedidos: criação, atualização e exclusão atômicas (total calculado no servidor)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_order_with_items(
  p_customer_id UUID,
  p_customer JSONB,
  p_order_date TIMESTAMPTZ,
  p_total NUMERIC,
  p_discount NUMERIC,
  p_observation TEXT,
  p_seller public.seller,
  p_items JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_discount NUMERIC;
  v_items_subtotal NUMERIC := 0;
  v_final_total NUMERIC;
BEGIN
  IF p_seller IS NULL THEN
    RAISE EXCEPTION 'Vendedor é obrigatório para criar o pedido';
  END IF;

  v_discount := CASE WHEN p_discount IS NOT NULL AND p_discount > 0 THEN ROUND(p_discount::numeric, 2) ELSE NULL END;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'quantity')::numeric <= 0 OR (item->>'unit_price')::numeric < 0
    ) THEN
      RAISE EXCEPTION 'Itens do pedido devem ter quantidade maior que zero e preço não negativo';
    END IF;

    SELECT COALESCE(SUM(ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2)), 0)
    INTO v_items_subtotal
    FROM jsonb_array_elements(p_items) AS item;

    v_final_total := GREATEST(0, ROUND((v_items_subtotal - COALESCE(v_discount, 0))::numeric, 2));
  ELSE
    v_final_total := GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2));
  END IF;

  INSERT INTO public.orders (
    customer_id,
    customer,
    order_date,
    total,
    discount,
    observation,
    seller
  )
  VALUES (
    p_customer_id,
    p_customer,
    COALESCE(p_order_date, NOW()),
    v_final_total,
    v_discount,
    p_observation,
    p_seller
  )
  RETURNING id INTO v_order_id;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    INSERT INTO public.order_items (
      order_id,
      product_id,
      quantity,
      unit_price,
      subtotal,
      observation
    )
    SELECT
      v_order_id,
      (item->>'product_id')::uuid,
      (item->>'quantity')::numeric,
      ROUND((item->>'unit_price')::numeric, 2),
      ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2),
      NULLIF(item->>'observation', '')
    FROM jsonb_array_elements(p_items) AS item;
  END IF;

  RETURN v_order_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_order_with_items(
  p_order_id UUID,
  p_customer_id UUID,
  p_customer JSONB,
  p_order_date TIMESTAMPTZ,
  p_total NUMERIC,
  p_discount NUMERIC,
  p_observation TEXT,
  p_seller public.seller,
  p_items JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_discount NUMERIC;
  v_items_subtotal NUMERIC := 0;
  v_final_total NUMERIC;
BEGIN
  IF p_seller IS NULL THEN
    RAISE EXCEPTION 'Vendedor é obrigatório para atualizar o pedido';
  END IF;

  v_discount := CASE WHEN p_discount IS NOT NULL AND p_discount > 0 THEN ROUND(p_discount::numeric, 2) ELSE NULL END;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'quantity')::numeric <= 0 OR (item->>'unit_price')::numeric < 0
    ) THEN
      RAISE EXCEPTION 'Itens do pedido devem ter quantidade maior que zero e preço não negativo';
    END IF;

    SELECT COALESCE(SUM(ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2)), 0)
    INTO v_items_subtotal
    FROM jsonb_array_elements(p_items) AS item;

    v_final_total := GREATEST(0, ROUND((v_items_subtotal - COALESCE(v_discount, 0))::numeric, 2));
  ELSE
    v_final_total := GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2));
  END IF;

  UPDATE public.orders
  SET
    customer_id = p_customer_id,
    customer = p_customer,
    order_date = COALESCE(p_order_date, order_date),
    total = v_final_total,
    discount = v_discount,
    observation = p_observation,
    seller = p_seller
  WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pedido não encontrado: %', p_order_id;
  END IF;

  DELETE FROM public.order_items WHERE order_id = p_order_id;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    INSERT INTO public.order_items (
      order_id,
      product_id,
      quantity,
      unit_price,
      subtotal,
      observation
    )
    SELECT
      p_order_id,
      (item->>'product_id')::uuid,
      (item->>'quantity')::numeric,
      ROUND((item->>'unit_price')::numeric, 2),
      ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2),
      NULLIF(item->>'observation', '')
    FROM jsonb_array_elements(p_items) AS item;
  END IF;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_order_atomic(p_order_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.order_items WHERE order_id = p_order_id;
  DELETE FROM public.orders WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pedido não encontrado: %', p_order_id;
  END IF;

  RETURN TRUE;
END;
$$;

-- ============================================================================
-- 3. Orçamentos: criação, atualização, exclusão e conversão atômicas
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_budget_with_items(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_address TEXT,
  p_order_date TIMESTAMPTZ,
  p_validity_date TIMESTAMPTZ,
  p_observations TEXT,
  p_seller public.seller,
  p_total NUMERIC,
  p_items JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_budget_id UUID;
  v_final_total NUMERIC;
BEGIN
  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'quantity')::numeric <= 0 OR (item->>'unit_price')::numeric < 0
    ) THEN
      RAISE EXCEPTION 'Itens do orçamento devem ter quantidade maior que zero e preço não negativo';
    END IF;

    SELECT COALESCE(SUM(ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2)), 0)
    INTO v_final_total
    FROM jsonb_array_elements(p_items) AS item;
  ELSE
    v_final_total := GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2));
  END IF;

  INSERT INTO public.budgets (
    customer_name,
    customer_phone,
    customer_address,
    order_date,
    validity_date,
    observations,
    seller,
    total,
    status
  )
  VALUES (
    COALESCE(p_customer_name, ''),
    COALESCE(p_customer_phone, ''),
    COALESCE(p_customer_address, ''),
    COALESCE(p_order_date, NOW()),
    COALESCE(p_validity_date, NOW()),
    p_observations,
    p_seller,
    GREATEST(0, ROUND(v_final_total::numeric, 2)),
    'aberto'
  )
  RETURNING id INTO v_budget_id;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    INSERT INTO public.budget_items (
      budget_id,
      product_id,
      quantity,
      unit_price,
      observation
    )
    SELECT
      v_budget_id,
      (item->>'product_id')::uuid,
      (item->>'quantity')::numeric,
      ROUND((item->>'unit_price')::numeric, 2),
      NULLIF(item->>'observation', '')
    FROM jsonb_array_elements(p_items) AS item;
  END IF;

  RETURN v_budget_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_budget_with_items(
  p_budget_id UUID,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_address TEXT,
  p_order_date TIMESTAMPTZ,
  p_validity_date TIMESTAMPTZ,
  p_observations TEXT,
  p_seller public.seller,
  p_total NUMERIC,
  p_items JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_final_total NUMERIC;
BEGIN
  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'quantity')::numeric <= 0 OR (item->>'unit_price')::numeric < 0
    ) THEN
      RAISE EXCEPTION 'Itens do orçamento devem ter quantidade maior que zero e preço não negativo';
    END IF;

    SELECT COALESCE(SUM(ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2)), 0)
    INTO v_final_total
    FROM jsonb_array_elements(p_items) AS item;
  ELSE
    v_final_total := GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2));
  END IF;

  UPDATE public.budgets
  SET
    customer_name = COALESCE(p_customer_name, customer_name),
    customer_phone = COALESCE(p_customer_phone, customer_phone),
    customer_address = COALESCE(p_customer_address, customer_address),
    order_date = COALESCE(p_order_date, order_date),
    validity_date = COALESCE(p_validity_date, validity_date),
    observations = p_observations,
    seller = p_seller,
    total = GREATEST(0, ROUND(v_final_total::numeric, 2))
  WHERE id = p_budget_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Orçamento não encontrado: %', p_budget_id;
  END IF;

  DELETE FROM public.budget_items WHERE budget_id = p_budget_id;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    INSERT INTO public.budget_items (
      budget_id,
      product_id,
      quantity,
      unit_price,
      observation
    )
    SELECT
      p_budget_id,
      (item->>'product_id')::uuid,
      (item->>'quantity')::numeric,
      ROUND((item->>'unit_price')::numeric, 2),
      NULLIF(item->>'observation', '')
    FROM jsonb_array_elements(p_items) AS item;
  END IF;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_budget_atomic(p_budget_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.budget_items WHERE budget_id = p_budget_id;
  DELETE FROM public.budgets WHERE id = p_budget_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Orçamento não encontrado: %', p_budget_id;
  END IF;

  RETURN TRUE;
END;
$$;

-- Conversão de orçamento com horário seguro ao meio-dia UTC (evita virada de dia em UTC-3)
CREATE OR REPLACE FUNCTION public.convert_budget_to_order(
  p_budget_id UUID,
  p_customer_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_budget public.budgets%ROWTYPE;
  v_order_id UUID;
  v_items_total NUMERIC;
  v_safe_order_date TIMESTAMPTZ;
BEGIN
  SELECT *
  INTO v_budget
  FROM public.budgets
  WHERE id = p_budget_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Orçamento não encontrado: %', p_budget_id;
  END IF;

  IF v_budget.status = 'convertido' THEN
    RAISE EXCEPTION 'Orçamento já foi convertido anteriormente';
  END IF;

  IF v_budget.seller IS NULL THEN
    RAISE EXCEPTION 'Orçamento precisa ter um vendedor definido para conversão';
  END IF;

  SELECT COALESCE(SUM(ROUND((bi.quantity::numeric * bi.unit_price::numeric), 2)), 0)
  INTO v_items_total
  FROM public.budget_items bi
  WHERE bi.budget_id = p_budget_id;

  v_safe_order_date := (((NOW() AT TIME ZONE 'America/Sao_Paulo')::date)::text || 'T12:00:00Z')::timestamptz;

  INSERT INTO public.orders (
    customer_id,
    customer,
    order_date,
    total,
    observation,
    seller
  )
  VALUES (
    p_customer_id,
    jsonb_build_object(
      'name', v_budget.customer_name,
      'phone', v_budget.customer_phone,
      'address', v_budget.customer_address
    ),
    v_safe_order_date,
    GREATEST(0, ROUND(COALESCE(NULLIF(v_items_total, 0), v_budget.total, 0)::numeric, 2)),
    v_budget.observations,
    v_budget.seller
  )
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (
    order_id,
    product_id,
    quantity,
    unit_price,
    subtotal,
    observation
  )
  SELECT
    v_order_id,
    bi.product_id,
    bi.quantity,
    ROUND(bi.unit_price::numeric, 2),
    ROUND((bi.quantity::numeric * bi.unit_price::numeric), 2),
    bi.observation
  FROM public.budget_items bi
  WHERE bi.budget_id = p_budget_id;

  UPDATE public.budgets
  SET
    status = 'convertido',
    converted_order_id = v_order_id
  WHERE id = p_budget_id;

  RETURN v_order_id;
END;
$$;

-- ============================================================================
-- 4. Recibos: criação, atualização e exclusão atômicas (total calculado no servidor)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_receipt_with_items(
  p_client_name TEXT,
  p_client_phone TEXT,
  p_client_address TEXT,
  p_receipt_date TIMESTAMPTZ,
  p_total NUMERIC,
  p_discount NUMERIC,
  p_observation TEXT,
  p_seller public.seller,
  p_items JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_receipt_id UUID;
  v_discount NUMERIC;
  v_items_subtotal NUMERIC := 0;
  v_final_total NUMERIC;
BEGIN
  IF p_seller IS NULL THEN
    RAISE EXCEPTION 'Vendedor é obrigatório para criar o recibo';
  END IF;

  v_discount := CASE WHEN p_discount IS NOT NULL AND p_discount > 0 THEN ROUND(p_discount::numeric, 2) ELSE NULL END;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'quantity')::numeric <= 0 OR (item->>'unit_price')::numeric < 0
    ) THEN
      RAISE EXCEPTION 'Itens do recibo devem ter quantidade maior que zero e preço não negativo';
    END IF;

    SELECT COALESCE(SUM(ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2)), 0)
    INTO v_items_subtotal
    FROM jsonb_array_elements(p_items) AS item;

    v_final_total := GREATEST(0, ROUND((v_items_subtotal - COALESCE(v_discount, 0))::numeric, 2));
  ELSE
    v_final_total := GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2));
  END IF;

  INSERT INTO public.receipts (
    client_name,
    client_phone,
    client_address,
    receipt_date,
    total,
    discount,
    observation,
    seller
  )
  VALUES (
    p_client_name,
    p_client_phone,
    p_client_address,
    COALESCE(p_receipt_date, NOW()),
    v_final_total,
    v_discount,
    p_observation,
    p_seller
  )
  RETURNING id INTO v_receipt_id;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    INSERT INTO public.receipt_items (
      receipt_id,
      product_id,
      quantity,
      unit_price,
      subtotal,
      observation
    )
    SELECT
      v_receipt_id,
      (item->>'product_id')::uuid,
      (item->>'quantity')::numeric,
      ROUND((item->>'unit_price')::numeric, 2),
      ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2),
      NULLIF(item->>'observation', '')
    FROM jsonb_array_elements(p_items) AS item;
  END IF;

  RETURN v_receipt_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_receipt_with_items(
  p_receipt_id UUID,
  p_client_name TEXT,
  p_client_phone TEXT,
  p_client_address TEXT,
  p_total NUMERIC,
  p_discount NUMERIC,
  p_observation TEXT,
  p_seller public.seller,
  p_items JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_discount NUMERIC;
  v_items_subtotal NUMERIC := 0;
  v_final_total NUMERIC;
BEGIN
  IF p_seller IS NULL THEN
    RAISE EXCEPTION 'Vendedor é obrigatório para atualizar o recibo';
  END IF;

  v_discount := CASE WHEN p_discount IS NOT NULL AND p_discount > 0 THEN ROUND(p_discount::numeric, 2) ELSE NULL END;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    IF EXISTS (
      SELECT 1 FROM jsonb_array_elements(p_items) AS item
      WHERE (item->>'quantity')::numeric <= 0 OR (item->>'unit_price')::numeric < 0
    ) THEN
      RAISE EXCEPTION 'Itens do recibo devem ter quantidade maior que zero e preço não negativo';
    END IF;

    SELECT COALESCE(SUM(ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2)), 0)
    INTO v_items_subtotal
    FROM jsonb_array_elements(p_items) AS item;

    v_final_total := GREATEST(0, ROUND((v_items_subtotal - COALESCE(v_discount, 0))::numeric, 2));
  ELSE
    v_final_total := GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2));
  END IF;

  UPDATE public.receipts
  SET
    client_name = p_client_name,
    client_phone = p_client_phone,
    client_address = p_client_address,
    total = v_final_total,
    discount = v_discount,
    observation = p_observation,
    seller = p_seller
  WHERE id = p_receipt_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Recibo não encontrado: %', p_receipt_id;
  END IF;

  DELETE FROM public.receipt_items WHERE receipt_id = p_receipt_id;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    INSERT INTO public.receipt_items (
      receipt_id,
      product_id,
      quantity,
      unit_price,
      subtotal,
      observation
    )
    SELECT
      p_receipt_id,
      (item->>'product_id')::uuid,
      (item->>'quantity')::numeric,
      ROUND((item->>'unit_price')::numeric, 2),
      ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2),
      NULLIF(item->>'observation', '')
    FROM jsonb_array_elements(p_items) AS item;
  END IF;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_receipt_atomic(p_receipt_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.receipt_items WHERE receipt_id = p_receipt_id;
  DELETE FROM public.receipts WHERE id = p_receipt_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Recibo não encontrado: %', p_receipt_id;
  END IF;

  RETURN TRUE;
END;
$$;

-- ============================================================================
-- 5. Crediário: ordem de locks padronizada (accounts -> account_items), lote atômico e delete seguro
-- ============================================================================
CREATE OR REPLACE FUNCTION public.update_account_item_atomic(
  p_item_id UUID,
  p_quantity NUMERIC,
  p_unit_price NUMERIC,
  p_retirada_por TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_account_id UUID;
  v_item public.account_items%ROWTYPE;
  v_new_subtotal NUMERIC;
  v_diff NUMERIC;
BEGIN
  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'Quantidade deve ser maior que zero';
  END IF;

  IF p_unit_price IS NULL OR p_unit_price < 0 THEN
    RAISE EXCEPTION 'Preço unitário inválido';
  END IF;

  -- Descobre account_id primeiro e trava accounts ANTES de account_items (mesma ordem de clear_account_atomic)
  SELECT account_id INTO v_account_id FROM public.account_items WHERE id = p_item_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item da conta não encontrado: %', p_item_id;
  END IF;

  PERFORM 1 FROM public.accounts WHERE id = v_account_id FOR UPDATE;

  SELECT *
  INTO v_item
  FROM public.account_items
  WHERE id = p_item_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item da conta não encontrado: %', p_item_id;
  END IF;

  v_new_subtotal := ROUND((p_quantity * p_unit_price)::numeric, 2);
  v_diff := ROUND((v_new_subtotal - v_item.amount)::numeric, 2);

  UPDATE public.account_items
  SET
    quantity = p_quantity,
    unit_price = ROUND(p_unit_price::numeric, 2),
    amount = v_new_subtotal,
    retirada_por = NULLIF(p_retirada_por, '')
  WHERE id = p_item_id;

  UPDATE public.accounts
  SET balance = ROUND((balance + CASE WHEN v_item.type = 'debit' THEN v_diff ELSE -v_diff END)::numeric, 2)
  WHERE id = v_account_id;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_account_item_atomic(p_item_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_account_id UUID;
  v_item public.account_items%ROWTYPE;
BEGIN
  SELECT account_id INTO v_account_id FROM public.account_items WHERE id = p_item_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item da conta não encontrado: %', p_item_id;
  END IF;

  PERFORM 1 FROM public.accounts WHERE id = v_account_id FOR UPDATE;

  SELECT *
  INTO v_item
  FROM public.account_items
  WHERE id = p_item_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item da conta não encontrado: %', p_item_id;
  END IF;

  DELETE FROM public.account_items WHERE id = p_item_id;

  UPDATE public.accounts
  SET balance = ROUND((balance - CASE WHEN v_item.type = 'debit' THEN v_item.amount ELSE -v_item.amount END)::numeric, 2)
  WHERE id = v_account_id;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.add_account_items_batch(
  p_customer_id UUID,
  p_items JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_account_id UUID;
  v_total_debit NUMERIC := 0;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Informe ao menos um item para adicionar à conta';
  END IF;

  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_items) AS item
    WHERE (item->>'quantity')::numeric <= 0 OR (item->>'unit_price')::numeric < 0
  ) THEN
    RAISE EXCEPTION 'Todos os itens devem ter quantidade maior que zero e preço não negativo';
  END IF;

  SELECT id
  INTO v_account_id
  FROM public.accounts
  WHERE customer_id = p_customer_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Conta não encontrada para o cliente: %', p_customer_id;
  END IF;

  SELECT COALESCE(SUM(ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2)), 0)
  INTO v_total_debit
  FROM jsonb_array_elements(p_items) AS item;

  INSERT INTO public.account_items (
    account_id,
    description,
    amount,
    type,
    product_id,
    quantity,
    unit_price,
    retirada_por
  )
  SELECT
    v_account_id,
    COALESCE(NULLIF(item->>'description', ''), 'Produto'),
    ROUND(((item->>'quantity')::numeric * (item->>'unit_price')::numeric), 2),
    'debit',
    NULLIF(item->>'product_id', '')::uuid,
    (item->>'quantity')::numeric,
    ROUND((item->>'unit_price')::numeric, 2),
    NULLIF(item->>'retirada_por', '')
  FROM jsonb_array_elements(p_items) AS item;

  UPDATE public.accounts
  SET balance = ROUND((balance + v_total_debit)::numeric, 2)
  WHERE id = v_account_id;

  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_account_atomic(p_account_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_account public.accounts%ROWTYPE;
BEGIN
  SELECT *
  INTO v_account
  FROM public.accounts
  WHERE id = p_account_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Conta não encontrada: %', p_account_id;
  END IF;

  IF COALESCE(v_account.balance, 0) > 0 THEN
    RAISE EXCEPTION 'Não é possível excluir uma conta com saldo devedor em aberto. Quite a conta antes de excluir.';
  END IF;

  DELETE FROM public.account_payments WHERE account_id = p_account_id;
  DELETE FROM public.account_items WHERE account_id = p_account_id;
  DELETE FROM public.accounts WHERE id = p_account_id;

  RETURN TRUE;
END;
$$;

-- ============================================================================
-- 6. Hardening de permissões de execução (revoga anon/PUBLIC e libera só authenticated)
-- ============================================================================
DO $$
DECLARE
  fn RECORD;
BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN (
        'add_account_item',
        'add_account_items_batch',
        'add_account_payment',
        'clear_account_atomic',
        'convert_budget_to_order',
        'create_budget_with_items',
        'create_order_with_items',
        'create_receipt_with_items',
        'delete_account_atomic',
        'delete_account_item_atomic',
        'delete_budget_atomic',
        'delete_order_atomic',
        'delete_receipt_atomic',
        'get_account_payments',
        'remove_account_payment',
        'remove_account_payment_by_account',
        'update_account_item_atomic',
        'update_budget_with_items',
        'update_order_with_items',
        'update_receipt_with_items'
      )
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon;', fn.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated;', fn.sig);
  END LOOP;
END $$;
