
-- This is a helper file to show the SQL needed to create the function in Supabase
-- Create a Supabase function to delete payments by account ID
CREATE OR REPLACE FUNCTION public.remove_account_payment_by_account(account_id_param UUID)
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
  -- Delete all payments for this account
  DELETE FROM account_payments
  WHERE account_id = account_id_param;
  
  RETURN TRUE;
END;
$$;
