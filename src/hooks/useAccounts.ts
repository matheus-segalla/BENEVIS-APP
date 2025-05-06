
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
        
        // Fetch account payments
        const { data: paymentsData, error: paymentsError } = await supabase
          .from('account_payments')
          .select('*')
          .eq('account_id', account.id);
        
        if (paymentsError) throw paymentsError;

        fetchedAccounts.push({
          id: account.id,
          customerId: account.customer_id,
          balance: account.balance,
          items: (itemsData || []).map(item => ({
            id: item.id,
            date: new Date(item.created_at),
            description: item.description,
            productId: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            amount: item.amount,
            type: item.type,
            retirada_por: item.retirada_por,
            retirada_em: item.retirada_em ? new Date(item.retirada_em) : new Date(),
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

      // Add payment to database
      const { data: paymentData, error: paymentError } = await supabase
        .from('account_payments')
        .insert([{
          account_id: account.id,
          valor_pago: amount,
        }])
        .select();
      
      if (paymentError) throw paymentError;

      // Update account balance
      const newBalance = account.balance - amount;
      const { error: updateError } = await supabase
        .from('accounts')
        .update({ 
          balance: newBalance,
          total_abatido: account.total_abatido + amount
        })
        .eq('id', account.id);
      
      if (updateError) throw updateError;

      // Add credit item to account_items
      const { error: itemError } = await supabase
        .from('account_items')
        .insert([{
          account_id: account.id,
          description: "Pagamento recebido",
          amount: amount,
          type: 'credit'
        }]);
      
      if (itemError) throw itemError;
      
      // Update local state
      const newPayment: AccountPayment = {
        id: paymentData?.[0]?.id || generateId(),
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
            balance: newBalance,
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
      
      if (!account) {
        // Create new account for this customer
        const { data, error } = await supabase
          .from('accounts')
          .insert([{
            customer_id: customerId,
            balance: item.type === 'debit' ? item.amount : -item.amount
          }])
          .select();
        
        if (error) throw error;
        
        account = {
          id: data[0].id,
          customerId,
          balance: item.type === 'debit' ? item.amount : -item.amount,
          items: [],
          payments: []
        };
      } else {
        // Update existing account
        const newBalance = item.type === 'debit' 
          ? account.balance + item.amount 
          : account.balance - item.amount;
          
        const { error } = await supabase
          .from('accounts')
          .update({ balance: newBalance })
          .eq('id', account.id);
          
        if (error) throw error;
      }
      
      // Add item to account_items
      const { data: itemData, error: itemError } = await supabase
        .from('account_items')
        .insert([{
          account_id: account.id,
          description: item.description,
          amount: item.amount,
          type: item.type,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.unit_price,
          retirada_por: item.retirada_por
        }])
        .select();
      
      if (itemError) throw itemError;
      
      // Update local state
      const newItem: AccountItem = {
        ...item,
        id: itemData?.[0]?.id || generateId(),
        date: new Date()
      };
      
      setAccounts(prev => {
        const existingAccount = prev.find(a => a.id === account?.id);
        
        if (existingAccount) {
          return prev.map(a => {
            if (a.id === account?.id) {
              const newBalance = item.type === 'debit' 
                ? a.balance + item.amount 
                : a.balance - item.amount;
                
              return {
                ...a,
                balance: newBalance,
                items: [...a.items, newItem]
              };
            }
            return a;
          });
        } else if (account) {
          return [...prev, account];
        }
        
        return prev;
      });
      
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
