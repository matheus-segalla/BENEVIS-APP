
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { sumCurrency } from "@/lib/money";
import type { Database } from "@/integrations/supabase/types";

export type AccountHistoryRecord = Database["public"]["Tables"]["account_history"]["Row"];

export const useAccountHistory = (customerId: string) => {
  const [historyRecords, setHistoryRecords] = useState<AccountHistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [totalSpent, setTotalSpent] = useState(0);

  const fetchAccountHistory = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("account_history")
        .select("*")
        .eq("customer_id", customerId)
        .order("cleared_at", { ascending: false });

      if (error) {
        console.error("Error fetching account history:", error);
        return;
      }

      const records = data || [];
      setHistoryRecords(records);

      // Total gasto inclui tanto o saldo quitado (balance_before) quanto os abatimentos parciais anteriores (total_paid)
      const total = sumCurrency(
        records.map((record) => (record.balance_before || 0) + (record.total_paid || 0))
      );

      setTotalSpent(total);
    } catch (err) {
      console.error("Unexpected error fetching account history:", err);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    fetchAccountHistory();
  }, [fetchAccountHistory]);

  const handleDeleteClick = (historyId: string) => {
    setSelectedHistoryId(historyId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedHistoryId) return;

    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("account_history")
        .delete()
        .eq("id", selectedHistoryId);

      if (error) {
        console.error("Error deleting history record:", error);
        toast.error("Erro ao excluir registro do histórico");
        return;
      }

      toast.success("Registro excluído com sucesso");
      fetchAccountHistory();
      setIsDeleteDialogOpen(false);
    } catch (err) {
      console.error("Unexpected error deleting history:", err);
      toast.error("Erro inesperado ao excluir registro");
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    historyRecords,
    loading,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    selectedHistoryId,
    isDeleting,
    handleDeleteClick,
    handleConfirmDelete,
    totalSpent
  };
};
