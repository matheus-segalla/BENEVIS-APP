-- Fase 0: Contenção de Segurança no Supabase
-- Pode ser executado diretamente no SQL Editor do Supabase (idempotente).

-- 1. Remover função legada de introspecção de schema exposta no schema público
DROP FUNCTION IF EXISTS public.get_user_defined_functions();

-- 2. Garantir que funções legadas de DDL dinâmico também estejam removidas
DROP FUNCTION IF EXISTS public.create_add_item_function();
DROP FUNCTION IF EXISTS public.create_add_payment_function();
DROP FUNCTION IF EXISTS public.create_get_payments_function();

-- 3. Auditoria: verificar se RLS está habilitado em todas as tabelas do schema public
SELECT
  schemaname,
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 4. Auditoria: listar políticas RLS atuais no schema public
SELECT
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 5. Auditoria: listar funções restantes no schema public (checar SECURITY DEFINER e search_path)
SELECT
  p.proname AS function_name,
  pg_get_function_identity_arguments(p.oid) AS args,
  p.prosecdef AS is_security_definer,
  p.proconfig AS config
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
ORDER BY p.proname;
