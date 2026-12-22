
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format, startOfDay, startOfWeek, startOfMonth, isAfter, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { isLocalTestSessionActive } from "@/utils/localTestAuth";

export type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

export const useSalesData = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch sales data
  useEffect(() => {
    const fetchSales = async () => {
      if (isLocalTestSessionActive()) {
        setSales([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("sales")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setSales(data || []);
      } catch (error) {
        console.error("Error fetching sales:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSales();
  }, []);

  return {
    sales,
    isLoading
  };
};
