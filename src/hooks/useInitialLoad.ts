
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import { toast } from "sonner";
import type { Customer } from "@/types/models";
import type { Product } from "@/types/models";

type InitialLoadResult = {
  isLoading: boolean;
  error: Error | null;
  products: Product[];
  customers: Customer[];
  refreshInitialData: () => Promise<void>;
};

/**
 * Hook to load initial data: products and customers
 */
export const useInitialLoad = (shouldLoad: boolean = true): InitialLoadResult => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loadingTrigger, setLoadingTrigger] = useState<number>(0);

  // Load products from Supabase (sem truncar em 1.000 linhas)
  const fetchProducts = async (): Promise<Product[]> => {
    try {
      const { data, error } = await fetchAllPages<Product>((from, to) =>
        supabase
          .from("products")
          .select("*")
          .order("name")
          .range(from, to)
      );

      if (error) {
        throw new Error(`Error loading products: ${error.message}`);
      }

      return data;
    } catch (err) {
      console.error("Error fetching products:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error loading products";
      throw new Error(errorMessage);
    }
  };

  // Load customers from Supabase (sem truncar em 1.000 linhas)
  const fetchCustomers = async (): Promise<Customer[]> => {
    try {
      const { data, error } = await fetchAllPages<Customer>((from, to) =>
        supabase
          .from("customers")
          .select("*")
          .order("name")
          .range(from, to)
      );

      if (error) {
        throw new Error(`Error loading customers: ${error.message}`);
      }

      return data;
    } catch (err) {
      console.error("Error fetching customers:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error loading customers";
      throw new Error(errorMessage);
    }
  };

  // Function to reload data on demand
  const refreshInitialData = async (): Promise<void> => {
    setLoadingTrigger(prev => prev + 1);
  };

  // Load both products and customers
  useEffect(() => {
    const loadInitialData = async () => {
      if (!shouldLoad) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Load products and customers in parallel
        const [productsResult, customersResult] = await Promise.all([
          fetchProducts(),
          fetchCustomers()
        ]);

        // Update state with fetched data
        setProducts(productsResult);
        setCustomers(customersResult);
        
        console.log(`Loaded ${productsResult.length} products and ${customersResult.length} customers`);
      } catch (err) {
        console.error("Error loading initial data:", err);
        const errorMessage = err instanceof Error ? err.message : "Unknown error loading initial data";
        setError(new Error(errorMessage));
        
        // Show error toast
        toast.error("Erro ao carregar dados iniciais", {
          description: errorMessage.substring(0, 100) + (errorMessage.length > 100 ? "..." : ""),
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, [shouldLoad, loadingTrigger]);

  return {
    isLoading,
    error,
    products,
    customers,
    refreshInitialData
  };
};

// Utility function to check if the initialization was successful
export const isInitialLoadSuccessful = (
  result: InitialLoadResult
): boolean => {
  return !result.isLoading && !result.error && result.products.length > 0 && result.customers.length > 0;
};

// Function to perform manual initialization (for testing or CLI tools)
export const manualInitialization = async (): Promise<{
  products: Product[];
  customers: Customer[];
  error: Error | null;
}> => {
  let productsData: Product[] = [];
  let customersData: Customer[] = [];
  let initializationError: Error | null = null;

  try {
    // Load products and customers
    const [productsResult, customersResult] = await Promise.all([
      // Using the internal functions defined in the useInitialLoad hook
      (async () => {
        try {
          const { data, error } = await supabase
            .from("products")
            .select("*")
            .order("name");

          if (error) throw new Error(`Error loading products: ${error.message}`);
          return data || [];
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : "Unknown error loading products";
          throw new Error(errorMessage);
        }
      })(),
      (async () => {
        try {
          const { data, error } = await supabase
            .from("customers")
            .select("*")
            .order("name");

          if (error) throw new Error(`Error loading customers: ${error.message}`);
          return data || [];
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : "Unknown error loading customers";
          throw new Error(errorMessage);
        }
      })()
    ]);

    productsData = productsResult;
    customersData = customersResult;
    
    console.log(`Manual initialization loaded ${productsData.length} products and ${customersData.length} customers`);
  } catch (err) {
    console.error("Error in manual initialization:", err);
    const errorMessage = err instanceof Error ? err.message : "Unknown error in manual initialization";
    initializationError = new Error(errorMessage);
  }

  return {
    products: productsData,
    customers: customersData,
    error: initializationError
  };
};
