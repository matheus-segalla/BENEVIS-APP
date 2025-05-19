import { useState } from "react";
import { toast } from "sonner";
import { queryClient } from "@/lib/queryClient";
import { PRODUCTS_QUERY_KEY } from "@/hooks/query/products";

export const useEnhancedDataLoading = () => {
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);

  // Wrap original loading functions with loading state management and error handling
  const loadOrdersWithState = async (originalLoadOrders: () => Promise<any>) => {
    if (originalLoadOrders === null) return [];
    
    setIsOrdersLoading(true);
    try {
      // Set up a timeout to prevent hanging
      const timeoutPromise = new Promise<[]>((_, reject) => 
        setTimeout(() => reject(new Error("Timeout loading orders")), 15000)
      );
      
      // Race the real operation against the timeout
      const result = await Promise.race([
        originalLoadOrders(),
        timeoutPromise
      ]);
      
      return result;
    } catch (error) {
      console.error("Error loading orders:", error);
      toast.error("Erro ao carregar pedidos. Tente novamente mais tarde.");
      return [];
    } finally {
      setIsOrdersLoading(false);
    }
  };

  // Modified to match DataContextType's return type (void)
  const loadBudgetsWithState = async (originalLoadBudgets: () => Promise<void>) => {
    if (originalLoadBudgets === null) return;
    
    setIsBudgetsLoading(true);
    try {
      // Set up a timeout to prevent hanging
      const timeoutPromise = new Promise<void>((_, reject) => 
        setTimeout(() => reject(new Error("Timeout loading budgets")), 15000)
      );
      
      // Race the real operation against the timeout
      await Promise.race([
        originalLoadBudgets(),
        timeoutPromise
      ]);
      
    } catch (error) {
      console.error("Error loading budgets:", error);
      toast.error("Erro ao carregar orçamentos. Tente novamente mais tarde.");
    } finally {
      setIsBudgetsLoading(false);
    }
  };

  // New enhanced loadProducts that invalidates React Query cache
  const enhancedLoadProducts = async (loadProducts: () => Promise<any>) => {
    if (loadProducts === null) return [];
    
    try {
      // Set up a timeout to prevent hanging
      const timeoutPromise = new Promise<[]>((_, reject) => 
        setTimeout(() => reject(new Error("Timeout loading products")), 15000)
      );
      
      // Race the real operation against the timeout
      const result = await Promise.race([
        loadProducts(),
        timeoutPromise
      ]);
      
      // Invalidate React Query cache to keep it in sync with the legacy state
      queryClient?.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
      return result;
    } catch (error) {
      console.error("Error loading products:", error);
      toast.error("Erro ao carregar produtos. Tente novamente mais tarde.");
      return [];
    }
  };

  return {
    isOrdersLoading,
    isBudgetsLoading,
    isAccountsLoading,
    loadOrdersWithState,
    loadBudgetsWithState,
    enhancedLoadProducts
  };
};
