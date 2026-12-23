import { useEffect, useMemo, useState } from "react";
import { isSameDay, isSameWeek } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import { toast } from "sonner";

export type SaleRecord = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

export type SalesPeriod = "today" | "weekly" | "all";

const ITEMS_PER_PAGE = 8;

export function useSalesList(refreshTrigger = 0) {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState<SalesPeriod>("today");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        setLoading(true);
        const { data, error } = await fetchAllPages<SaleRecord>((from, to) =>
          supabase
            .from("sales")
            .select("*")
            .order("created_at", { ascending: false })
            .range(from, to)
        );

        if (error) throw error;
        setSales(data || []);
        setCurrentPage(1);
      } catch (error) {
        console.error("Erro ao buscar vendas:", error);
        toast.error("Erro ao carregar vendas");
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, [refreshTrigger]);

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("sales").delete().match({ id });

      if (error) {
        console.error("Erro ao excluir:", error);
        toast.error("Erro ao excluir venda");
        return;
      }

      setSales((prevSales) => prevSales.filter((sale) => sale.id !== id));
      toast.success("Venda excluída com sucesso");
    } catch (error) {
      console.error("Erro inesperado ao excluir venda:", error);
      toast.error("Erro inesperado ao excluir venda");
    }
  };

  const filteredSales = useMemo(() => {
    const now = new Date();
    let result = sales;

    if (activePeriod === "today") {
      result = result.filter((sale) => isSameDay(new Date(sale.created_at), now));
    } else if (activePeriod === "weekly") {
      result = result.filter((sale) =>
        isSameWeek(new Date(sale.created_at), now, { weekStartsOn: 1 })
      );
    }

    if (selectedDate) {
      result = result.filter((sale) => isSameDay(new Date(sale.created_at), selectedDate));
    }

    return result;
  }, [sales, activePeriod, selectedDate]);

  const totalPages = Math.max(1, Math.ceil(filteredSales.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activePeriod, selectedDate]);

  const paginatedSales = useMemo(
    () =>
      filteredSales.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
      ),
    [filteredSales, currentPage]
  );

  const handlePeriodChange = (period: SalesPeriod) => {
    setActivePeriod(period);
    if (selectedDate) {
      setSelectedDate(undefined);
    }
  };

  return {
    sales,
    filteredSales,
    paginatedSales,
    loading,
    activePeriod,
    selectedDate,
    setSelectedDate,
    currentPage,
    setCurrentPage,
    totalPages,
    handlePeriodChange,
    handleDelete,
  };
}
