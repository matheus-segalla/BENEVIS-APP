
import { useMemo } from "react";
import type { Customer, CustomerAccount } from "@/types/models";
import type { Order } from "@/types/orders";

export const useCustomerMetrics = (
  customers: Customer[],
  accounts: CustomerAccount[],
  orders: Order[]
) => {
  return useMemo(() => {
    // Map to track customer total purchase amount
    const customerPurchases = new Map<string, number>();
    
    // Process orders to get customer purchase amounts
    orders.forEach(order => {
      if (order.customer_id) {
        const currentAmount = customerPurchases.get(order.customer_id) || 0;
        customerPurchases.set(order.customer_id, currentAmount + order.total);
      }
    });

    // Get top 5 customers
    const topCustomers = customers
      .filter(customer => customerPurchases.has(customer.id))
      .map(customer => ({
        id: customer.id,
        name: customer.name,
        totalPurchases: customerPurchases.get(customer.id) || 0,
        orderCount: orders.filter(order => order.customer_id === customer.id).length
      }))
      .sort((a, b) => b.totalPurchases - a.totalPurchases)
      .slice(0, 5);

    // Get accounts with balance (simulating overdue accounts)
    const overdueAccounts = accounts
      .filter(account => account.balance > 0)
      .map(account => {
        const customer = customers.find(c => c.id === account.customerId);
        return {
          id: account.id,
          customerId: account.customerId,
          customerName: customer?.name || 'Cliente Desconhecido',
          balance: account.balance,
          // Simulating days overdue (would come from real due dates in production)
          daysOverdue: Math.floor(Math.random() * 30) + 1
        };
      })
      .sort((a, b) => b.balance - a.balance)
      .slice(0, 5);

    return { topCustomers, overdueAccounts };
  }, [customers, accounts, orders]);
};
