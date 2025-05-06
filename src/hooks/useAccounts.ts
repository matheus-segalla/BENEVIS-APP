
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { generateId } from "@/utils/dataUtils";
import { supabase } from "@/integrations/supabase/client";
import type { CustomerAccount, AccountItem, AccountPayment } from "@/types/models";

export const useAccounts = () => {
  const [accounts, setAccounts] = useState<CustomerAccount[]>([]);

  const loadAccounts = async () => {
    try {
      // Fetch all accounts
      const { data: accountsData, error: accountsError } = await supabase
        .from('accounts')
        .select('*');
      
      if (accountsError) throw accountsError;

      const fetchedAccounts: CustomerAccount[] = [];
      
      // For each account, fetch its items and payments
      for (const account of accountsData || []) {
        // Fetch account items
        const { data: itemsData, error: itemsError } = await supabase
          .from('account_items')
          .select('*')
          .eq('account_id', account.id);
        
        if (itemsError) throw itemsError;
        
        // Manually fetch account payments as it might not be in TypeScript definitions yet
        const { data: paymentsData, error: paymentsError } = await supabase
          .rpc('get_account_payments', { account_id_param: account.id });
        
        if (paymentsError) throw paymentsError;

        fetchedAccounts.push({
          id: account.id,
          customerId: account.customer_id,
          balance: account.balance,
          total_abatido: account.total_abatido || 0,
          items: (itemsData || []).map(item => ({
            id: item.id,
            date: new Date(item.created_at),
            description: item.description,
            productId: item.product_id || undefined,
            quantity: item.quantity || undefined,
            unit_price: item.unit_price || undefined,
            amount: item.amount,
            type: item.type as 'debit' | 'credit',
            retirada_por: item.retirada_por || undefined,
            retirada_em: item.retirada_em ? new Date(item.retirada_em) : undefined,
          })),
          payments: (paymentsData || []).map(payment => ({
            id: payment.id,
            date: new Date(payment.data_pagamento),
            amount: payment.valor_pago,
          })),
        });
      }

      setAccounts(fetchedAccounts);
    } catch (error) {
      console.error("Error loading accounts:", error);
      toast.error("Erro ao carregar contas");
    }
  };

  const getAccountForCustomer = (customerId: string) => {
    return accounts.find(a => a.customerId === customerId);
  };

  const addPaymentToAccount = async (customerId: string, amount: number) => {
    try {
      const account = accounts.find(a => a.customerId === customerId);
      if (!account) {
        toast.error("Conta não encontrada");
        return;
      }

      // Add payment directly using SQL function
      const { data: paymentData, error: paymentError } = await supabase
        .rpc('add_account_payment', { 
          account_id_param: account.id, 
          payment_amount: amount 
        });
      
      if (paymentError) throw paymentError;

      // Update local state
      const newPayment: AccountPayment = {
        id: generateId(),
        date: new Date(),
        amount
      };
      
      const newItem: AccountItem = {
        id: generateId(),
        date: new Date(),
        description: "Pagamento recebido",
        amount,
        type: 'credit'
      };
      
      setAccounts(accounts.map(a => {
        if (a.id === account.id) {
          return {
            ...a,
            balance: a.balance - amount,
            total_abatido: (a.total_abatido || 0) + amount,
            items: [...a.items, newItem],
            payments: [...a.payments, newPayment]
          };
        }
        return a;
      }));
      
      toast.success("Pagamento registrado com sucesso!");
      
      // Reload accounts to ensure data consistency
      loadAccounts();
      
    } catch (error) {
      console.error("Error adding payment:", error);
      toast.error("Erro ao adicionar pagamento");
    }
  };

  const addItemToAccount = async (customerId: string, item: Omit<AccountItem, "id" | "date">) => {
    try {
      // Check if account exists for this customer
      let account = accounts.find(a => a.customerId === customerId);
      
      // Add the item using a stored procedure
      const { data, error } = await supabase
        .rpc('add_account_item', {
          customer_id_param: customerId,
          description_param: item.description,
          amount_param: item.amount,
          type_param: item.type,
          product_id_param: item.productId || null,
          quantity_param: item.quantity || null,
          unit_price_param: item.unit_price || null,
          retirada_por_param: item.retirada_por || null
        });
      
      if (error) throw error;
      
      toast.success("Item adicionado à conta do cliente!");
      
      // Reload accounts to ensure data consistency
      loadAccounts();
      
    } catch (error) {
      console.error("Error adding item to account:", error);
      toast.error("Erro ao adicionar item à conta");
    }
  };

  return {
    accounts,
    loadAccounts,
    getAccountForCustomer,
    addPaymentToAccount,
    addItemToAccount,
  };
};
