
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

export const useAccountHistory = (customerId: string) => {
  const [historyRecords, setHistoryRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [totalSpent, setTotalSpent] = useState(0);

  useEffect(() => {
    fetchAccountHistory();
  }, [customerId]);

  const fetchAccountHistory = async () => {
    setLoading(true);
    try {
      // Using 'as any' to bypass TypeScript checking until types are updated
      const { data, error } = await (supabase as any)
        .from("account_history")
        .select("*")
        .eq("customer_id", customerId)
        .order("cleared_at", { ascending: false });

      if (error) {
        console.error("Error fetching account history:", error);
        return;
      }

      setHistoryRecords(data || []);
      
      // Calculate the total amount spent by the customer (sum of all balance_before values)
      const total = (data || []).reduce((sum: number, record: any) => {
        return sum + (record.balance_before || 0);
      }, 0);
      
      setTotalSpent(total);
      
    } catch (err) {
      console.error("Unexpected error fetching account history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (historyId: string) => {
    setSelectedHistoryId(historyId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedHistoryId) return;
    
    setIsDeleting(true);
    try {
      const { error } = await (supabase as any)
        .from("account_history")
        .delete()
        .eq("id", selectedHistoryId);

      if (error) {
        console.error("Error deleting history record:", error);
        toast.error("Erro ao excluir registro do histórico");
        return;
      }

      toast.success("Registro excluído com sucesso");
      fetchAccountHistory(); // Refresh the list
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
