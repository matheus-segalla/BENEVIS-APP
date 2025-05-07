
import { useState, useEffect } from "react";
import { useProducts } from "./useProducts";
import { useCustomers } from "./useCustomers";

export const useInitialLoad = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  const { loadProducts } = useProducts();
  const { fetchCustomers } = useCustomers();

  useEffect(() => {
    const loadEssentialData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Load essential data in parallel for better performance
        await Promise.all([
          loadProducts(),
          fetchCustomers()
        ]);
        
        console.log("Essential data loaded successfully");
      } catch (err) {
        console.error("Error loading essential data:", err);
        setError(err instanceof Error ? err : new Error("Failed to load essential data"));
      } finally {
        setIsLoading(false);
      }
    };

    loadEssentialData();
  }, []);

  return { isLoading, error };
};
