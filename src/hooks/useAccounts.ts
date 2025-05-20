
import { useState } from "react";
import { toast } from "sonner";
import { generateId } from "@/utils/dataUtils";
import type { CustomerAccount } from "@/types/accounts";
import type { AccountItem } from "@/types/accounts";

// Define a type for account payments since we're using it internally
type AccountPayment = {
  id: string;
  date: Date;
  amount: number;
};

export const useAccounts = () => {
  const [accounts, setAccounts] = useState<CustomerAccount[]>([]);

  const getAccountForCustomer = (customerId: string) => {
    return accounts.find(a => a.customerId === customerId || a.customer_id === customerId);
  };

  const addPaymentToAccount = async (customerId: string, amount: number): Promise<boolean> => {
    try {
      setAccounts(accounts.map(account => {
        if (account.customerId === customerId || account.customer_id === customerId) {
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
      return true;
    } catch (error) {
      console.error("Error adding payment:", error);
      toast.error("Erro ao registrar pagamento");
      return false;
    }
  };

  const addItemToAccount = async (customerId: string, item: Omit<AccountItem, "id">): Promise<boolean> => {
    try {
      const existingAccount = accounts.find(a => a.customerId === customerId || a.customer_id === customerId);
      
      if (existingAccount) {
        setAccounts(accounts.map(account => {
          if (account.customerId === customerId || account.customer_id === customerId) {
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
          customer_id: customerId,  // Add this property for compatibility
          balance: newItem.subtotal,
          total_abatido: 0,         // Add this property for compatibility
          created_at: new Date().toISOString(), // Add this property for compatibility
          items: [newItem],
          payments: []
        };
        
        setAccounts([...accounts, newAccount]);
      }
      
      toast.success("Item adicionado à conta do cliente!");
      return true;
    } catch (error) {
      console.error("Error adding item:", error);
      toast.error("Erro ao adicionar item à conta");
      return false;
    }
  };

  return {
    accounts,
    getAccountForCustomer,
    addPaymentToAccount,
    addItemToAccount,
  };
};
