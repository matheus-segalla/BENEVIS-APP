
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { generateId } from "@/utils/dataUtils";
import type { CustomerAccount, AccountItem, AccountPayment } from "@/types/models";

export const useAccounts = () => {
  const [accounts, setAccounts] = useState<CustomerAccount[]>([]);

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
        
        const newItem: AccountItem = {
          id: generateId(),
          date: new Date(),
          description: "Pagamento recebido",
          amount,
          type: 'credit'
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
          const newBalance = item.type === 'debit' 
            ? account.balance + item.amount 
            : account.balance - item.amount;
          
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
        balance: item.type === 'debit' ? item.amount : -item.amount,
        items: [newItem],
        payments: []
      };
      
      setAccounts([...accounts, newAccount]);
    }
    
    toast.success("Item adicionado à conta do cliente!");
  };

  return {
    accounts,
    getAccountForCustomer,
    addPaymentToAccount,
    addItemToAccount,
  };
};
