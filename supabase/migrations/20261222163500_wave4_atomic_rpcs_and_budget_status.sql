-- Onda 4: Transações atômicas no PostgreSQL (Pedidos, Orçamentos, Recibos e Crediário)
-- e rastreabilidade de conversão de orçamentos (status + converted_order_id).
-- Todas as funções usam SECURITY INVOKER para respeitar integralmente as políticas de RLS.

-- 1. Status e rastreabilidade de conversão em budgets
ALTER TABLE public.budgets
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'aberto',
  ADD COLUMN IF NOT EXISTS converted_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'budgets_status_check'
      AND conrelid = 'public.budgets'::regclass
  ) THEN
    ALTER TABLE public.budgets
      ADD CONSTRAINT budgets_status_check CHECK (status IN ('aberto', 'convertido'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_budgets_status_created_at
  ON public.budgets (status, created_at DESC);

-- 2. Remover funções legadas de DDL dinâmico expostas no schema público (superfície de risco)
DROP FUNCTION IF EXISTS public.create_add_item_function();
DROP FUNCTION IF EXISTS public.create_add_payment_function();
DROP FUNCTION IF EXISTS public.create_get_payments_function();

-- 3. Pedidos: criação atômica (orders + order_items)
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
BEGIN
  IF p_seller IS NULL THEN
    RAISE EXCEPTION 'Vendedor é obrigatório para criar o pedido';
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
    GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2)),
    CASE WHEN p_discount IS NOT NULL AND p_discount > 0 THEN ROUND(p_discount::numeric, 2) ELSE NULL END,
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

-- 4. Pedidos: atualização atômica (rollback automático se inserção dos itens falhar)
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
BEGIN
  IF p_seller IS NULL THEN
    RAISE EXCEPTION 'Vendedor é obrigatório para atualizar o pedido';
  END IF;

  UPDATE public.orders
  SET
    customer_id = p_customer_id,
    customer = p_customer,
    order_date = COALESCE(p_order_date, order_date),
    total = GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2)),
    discount = CASE WHEN p_discount IS NOT NULL AND p_discount > 0 THEN ROUND(p_discount::numeric, 2) ELSE NULL END,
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

-- 5. Orçamentos: conversão atômica para pedido (marca orçamento como 'convertido' e vincula order_id)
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
    NOW(),
    GREATEST(0, ROUND(COALESCE(v_budget.total, 0)::numeric, 2)),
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

-- 6. Recibos: atualização atômica (receipts + receipt_items)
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
BEGIN
  IF p_seller IS NULL THEN
    RAISE EXCEPTION 'Vendedor é obrigatório para atualizar o recibo';
  END IF;

  UPDATE public.receipts
  SET
    client_name = p_client_name,
    client_phone = p_client_phone,
    client_address = p_client_address,
    total = GREATEST(0, ROUND(COALESCE(p_total, 0)::numeric, 2)),
    discount = CASE WHEN p_discount IS NOT NULL AND p_discount > 0 THEN ROUND(p_discount::numeric, 2) ELSE NULL END,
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

-- 7. Crediário: quitação atômica da conta (histórico + limpeza + saldo zerado sob lock)
CREATE OR REPLACE FUNCTION public.clear_account_atomic(p_account_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_account public.accounts%ROWTYPE;
  v_items JSONB;
  v_payments JSONB;
BEGIN
  SELECT *
  INTO v_account
  FROM public.accounts
  WHERE id = p_account_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Conta não encontrada: %', p_account_id;
  END IF;

  SELECT COALESCE(jsonb_agg(to_jsonb(ai) ORDER BY ai.created_at DESC), '[]'::jsonb)
  INTO v_items
  FROM public.account_items ai
  WHERE ai.account_id = p_account_id;

  SELECT COALESCE(jsonb_agg(to_jsonb(ap) ORDER BY ap.data_pagamento DESC), '[]'::jsonb)
  INTO v_payments
  FROM public.account_payments ap
  WHERE ap.account_id = p_account_id;

  INSERT INTO public.account_history (
    account_id,
    customer_id,
    items,
    payments,
    total_paid,
    balance_before
  )
  VALUES (
    v_account.id,
    v_account.customer_id,
    v_items,
    v_payments,
    COALESCE(v_account.total_abatido, 0),
    v_account.balance
  );

  DELETE FROM public.account_items WHERE account_id = p_account_id;
  DELETE FROM public.account_payments WHERE account_id = p_account_id;

  UPDATE public.accounts
  SET
    balance = 0,
    total_abatido = 0
  WHERE id = p_account_id;

  RETURN TRUE;
END;
$$;

-- 8. Crediário: edição atômica de item recalculando saldo no servidor (sem race condition)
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

  SELECT *
  INTO v_item
  FROM public.account_items
  WHERE id = p_item_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item da conta não encontrado: %', p_item_id;
  END IF;

  PERFORM 1 FROM public.accounts WHERE id = v_item.account_id FOR UPDATE;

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
  WHERE id = v_item.account_id;

  RETURN TRUE;
END;
$$;

-- 9. Crediário: exclusão atômica de item revertendo saldo no servidor
CREATE OR REPLACE FUNCTION public.delete_account_item_atomic(p_item_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_item public.account_items%ROWTYPE;
BEGIN
  SELECT *
  INTO v_item
  FROM public.account_items
  WHERE id = p_item_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item da conta não encontrado: %', p_item_id;
  END IF;

  PERFORM 1 FROM public.accounts WHERE id = v_item.account_id FOR UPDATE;

  DELETE FROM public.account_items WHERE id = p_item_id;

  UPDATE public.accounts
  SET balance = ROUND((balance - CASE WHEN v_item.type = 'debit' THEN v_item.amount ELSE -v_item.amount END)::numeric, 2)
  WHERE id = v_item.account_id;

  RETURN TRUE;
END;
$$;
