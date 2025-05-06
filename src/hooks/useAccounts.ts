
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { generateId } from "@/utils/dataUtils";
import type { CustomerAccount, AccountItem, AccountPayment, AccountItemReturn, AccountPaymentReturn, DatabaseAccount } from "@/types/models";

export const useAccounts = () => {
  const [accounts, setAccounts] = useState<CustomerAccount[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAccounts = async () => {
    setLoading(true);
    
    try {
      const { data: accountsData, error: accountsError } = await supabase
        .from('accounts')
        .select('*');
      
      if (accountsError) throw accountsError;

      const accountsList = accountsData as DatabaseAccount[];
      const accountsWithDetails: CustomerAccount[] = [];
      
      for (const account of accountsList) {
        // Fetch account items
        const { data: itemsData, error: itemsError } = await supabase
          .from('account_items')
          .select('*')
          .eq('account_id', account.id);
        
        if (itemsError) throw itemsError;
        
        // Fetch account payments
        const { data: paymentsData, error: paymentsError } = await supabase
          .rpc<AccountPaymentReturn[]>('get_account_payments', {
            account_id_param: account.id
          });
        
        if (paymentsError) throw paymentsError;
        
        // Transform data to match our frontend model
        const items = (itemsData as AccountItemReturn[]).map(item => ({
          id: item.id,
          date: new Date(item.created_at),
          description: item.description,
          productId: item.product_id,
          quantity: item.quantity,
          amount: item.amount,
          type: item.type
        }));
        
        const payments = (paymentsData || []).map(payment => ({
          id: payment.id,
          date: new Date(payment.data_pagamento),
          amount: payment.valor_pago
        }));
        
        accountsWithDetails.push({
          id: account.id,
          customerId: account.customer_id,
          balance: account.balance,
          total_abatido: account.total_abatido,
          items,
          payments
        });
      }
      
      setAccounts(accountsWithDetails);
    } catch (error) {
      console.error("Error fetching accounts:", error);
      toast.error("Erro ao carregar contas de clientes");
    } finally {
      setLoading(false);
    }
  };

  const getAccountForCustomer = (customerId: string) => {
    return accounts.find(a => a.customerId === customerId);
  };

  const addPaymentToAccount = async (customerId: string, amount: number) => {
    try {
      const account = accounts.find(a => a.customerId === customerId);
      
      if (!account) {
        toast.error("Conta não encontrada para este cliente");
        return;
      }
      
      const { data, error } = await supabase.rpc<boolean, { account_id: string, payment_amount: number }>(
        'add_account_payment',
        { account_id: account.id, payment_amount: amount }
      );
      
      if (error) throw error;
      
      // Update local state
      await fetchAccounts();
      
      toast.success("Pagamento registrado com sucesso!");
    } catch (error) {
      console.error("Error adding payment:", error);
      toast.error("Erro ao registrar pagamento");
    }
  };

  const addItemToAccount = async (customerId: string, item: Omit<AccountItem, "id" | "date">) => {
    try {
      const existingAccount = accounts.find(a => a.customerId === customerId);
      
      const { data, error } = await supabase.rpc<boolean, {
        customer_id: string;
        description: string;
        amount: number;
        type: 'debit' | 'credit';
        product_id?: string;
        quantity?: number;
        unit_price?: number;
        retirada_por?: string;
      }>(
        'add_account_item',
        {
          customer_id: customerId,
          description: item.description,
          amount: item.amount,
          type: item.type,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.quantity && item.amount ? item.amount / item.quantity : null,
          retirada_por: null
        }
      );
      
      if (error) throw error;
      
      // Update local state
      await fetchAccounts();
      
      toast.success("Item adicionado à conta do cliente!");
    } catch (error) {
      console.error("Error adding account item:", error);
      toast.error("Erro ao adicionar item na conta");
    }
  };

  const createAccountForCustomer = async (customerId: string) => {
    try {
      // Check if account already exists
      const existingAccount = accounts.find(a => a.customerId === customerId);
      if (existingAccount) {
        toast.info("Este cliente já possui uma conta");
        return;
      }
      
      // Create new account in database
      const { data, error } = await supabase
        .from('accounts')
        .insert([{ customer_id: customerId, balance: 0, total_abatido: 0 }])
        .select()
        .single();
      
      if (error) throw error;
      
      // Update local state
      await fetchAccounts();
      
      toast.success("Conta criada com sucesso para o cliente!");
      return data;
    } catch (error) {
      console.error("Error creating account:", error);
      toast.error("Erro ao criar conta para o cliente");
      return null;
    }
  };

  return {
    accounts,
    loading,
    fetchAccounts,
    getAccountForCustomer,
    addPaymentToAccount,
    addItemToAccount,
    createAccountForCustomer
  };
};
