
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import type { Receipt } from "@/types/receipts";
import { normalizeReceipt } from "@/utils/normalizeReceipt";

export const useReceiptsData = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch receipts data
  useEffect(() => {
    const fetchReceipts = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await fetchAllPages((from, to) =>
          supabase
            .from("receipts")
            .select("*")
            .order("created_at", { ascending: false })
            .range(from, to)
        );

        if (error) throw error;
        
        // Use the normalize utility to convert string dates to Date objects
        const normalizedData = data ? data.map(receipt => normalizeReceipt(receipt)) : [];
        setReceipts(normalizedData);
      } catch (error) {
        console.error("Error fetching receipts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReceipts();
  }, []);

  return {
    receipts,
    isLoading
  };
};
