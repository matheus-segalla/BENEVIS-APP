import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { generateId } from "@/utils/dataUtils";
import type { CustomerAccount } from "@/types/models";
import type { AccountItem } from "@/types/accounts";

// Define a type for account payments since we're using it internally
type AccountPayment = {
  id: string;
  date: Date;
  amount: number;
};

export const useAccounts = () => {
  const [accounts, setAccounts] = useState<CustomerAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const getAccountForCustomer = (customerId: string) => {
    return accounts.find(a => a.customerId === customerId);
  };

  const addPaymentToAccount = (customerId: string, amount: number) => {
    setAccounts(accounts.map(account => {
      if (account.customerId === customerId) {
        const newPayment: AccountPayment = {
          id: generateId(),
          date: new Date(),
          amount
        };
        
        // Create a compatible account item for the UI
        const newItem: AccountItem = {
          id: generateId(),
          product_id: "",  // No product for payments
          quantity: 1,     // Standard quantity for payments
          unit_price: amount,
          subtotal: amount,
        };
        
        const newBalance = account.balance - amount;
        
        return {
          ...account,
          balance: newBalance,
          items: [...account.items, newItem],
          payments: [...account.payments, newPayment]
        };
      }
      return account;
    }));
    
    toast.success("Pagamento registrado com sucesso!");
  };

  const addItemToAccount = (customerId: string, item: Omit<AccountItem, "id">) => {
    const existingAccount = accounts.find(a => a.customerId === customerId);
    
    if (existingAccount) {
      setAccounts(accounts.map(account => {
        if (account.customerId === customerId) {
          const newItem = { ...item, id: generateId() };
          // Calculate balance based on the item's subtotal
          const newBalance = account.balance + newItem.subtotal;
          
          return {
            ...account,
            balance: newBalance,
            items: [...account.items, newItem]
          };
        }
        return account;
      }));
    } else {
      const newItem = { ...item, id: generateId() };
      const newAccount: CustomerAccount = {
        id: generateId(),
        customerId,
        balance: newItem.subtotal,
        items: [newItem],
        payments: []
      };
      
      setAccounts([...accounts, newAccount]);
    }
    
    toast.success("Item adicionado à conta do cliente!");
  };

  return {
    accounts,
    isLoading, 
    getAccountForCustomer,
    addPaymentToAccount,
    addItemToAccount
  };
};
