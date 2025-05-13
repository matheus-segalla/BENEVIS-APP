
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Receipt } from "@/types/receipts";

export const useReceiptsData = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch receipts data
  useEffect(() => {
    const fetchReceipts = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("receipts")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setReceipts(data || []);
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
