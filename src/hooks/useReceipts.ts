import { useState, useEffect, useCallback, useRef } from "react";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";
import { 
  fetchReceipts as fetchReceiptsApi, 
  fetchReceiptWithItems as fetchReceiptWithItemsApi 
} from "@/services/receipts";
import { 
  createReceipt as createReceiptApi, 
  updateReceipt as updateReceiptApi, 
  deleteReceipt as deleteReceiptApi 
} from "@/services/receipts";
import { toast } from "@/components/ui/use-toast";
import { useReceiptsCache } from "./useReceiptsCache";

/**
 * Hook for managing receipts state and operations
 */
export const useReceipts = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingReceiptIds, setLoadingReceiptIds] = useState<string[]>([]);
  const { cacheReceipt, getCachedReceipt, invalidateCache, clearCache } = useReceiptsCache();
  
  // Use ref to track cleanup timeouts
  const cleanupTimeouts = useRef<Map<string, NodeJS.Timeout>>(new Map());

  /**
   * Tracks loading state for individual receipts with auto-cleanup
   */
  const startLoadingReceipt = useCallback((receiptId: string) => {
    console.log("Starting to load receipt:", receiptId);
    setLoadingReceiptIds(prev => {
      if (prev.includes(receiptId)) {
        console.log("Receipt already loading:", receiptId);
        return prev;
      }
      return [...prev, receiptId];
    });
    
    // Auto-cleanup after 30 seconds to prevent stuck states
    const timeoutId = setTimeout(() => {
      console.log("Auto-cleanup loading state for receipt:", receiptId);
      finishLoadingReceipt(receiptId);
    }, 30000);
    
    cleanupTimeouts.current.set(receiptId, timeoutId);
  }, []);

  const finishLoadingReceipt = useCallback((receiptId: string) => {
    console.log("Finishing load for receipt:", receiptId);
    setLoadingReceiptIds(prev => prev.filter(id => id !== receiptId));
    
    // Clear the cleanup timeout
    const timeoutId = cleanupTimeouts.current.get(receiptId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      cleanupTimeouts.current.delete(receiptId);
    }
  }, []);

  const isReceiptLoading = useCallback((receiptId: string) => {
    return loadingReceiptIds.includes(receiptId);
  }, [loadingReceiptIds]);

  /**
   * Loads all receipts
   */
  const loadReceipts = useCallback(async (): Promise<Receipt[]> => {
    if (isLoading) {
      console.log("Already loading receipts, skipping...");
      return receipts;
    }
    
    setIsLoading(true);
    try {
      const data = await fetchReceiptsApi();
      setReceipts(data);
      return data;
    } catch (error) {
      console.error("Error loading receipts:", error);
      toast({
        title: "Erro ao carregar recibos",
        variant: "destructive"
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, receipts]);

  /**
   * Loads a single receipt with its items - improved to prevent duplicate calls
   */
  const loadReceiptWithItems = useCallback(async (receiptId: string): Promise<Receipt | null> => {
    if (!receiptId) {
      console.log("No receiptId provided");
      return null;
    }
    
    // Verificar se esse recibo já está sendo carregado
    if (isReceiptLoading(receiptId)) {
      console.log(`Receipt ${receiptId} is already loading, waiting...`);
      return null;
    }
    
    // Primeiro tenta buscar do cache
    const cachedReceipt = getCachedReceipt(receiptId);
    if (cachedReceipt) {
      console.log(`Using cached data for receipt ${receiptId}`);
      return cachedReceipt;
    }
    
    // Se não estiver no cache, busca do servidor
    startLoadingReceipt(receiptId);
    
    try {
      console.log(`Fetching receipt ${receiptId} from server`);
      const receipt = await fetchReceiptWithItemsApi(receiptId);
      
      // Salva no cache se recebeu dados
      if (receipt) {
        cacheReceipt(receipt);
        console.log(`Receipt ${receiptId} cached successfully`);
      }
      
      return receipt;
    } catch (error) {
      console.error("Error loading receipt details:", error);
      toast({
        title: "Erro ao carregar detalhes do recibo",
        variant: "destructive"
      });
      return null;
    } finally {
      finishLoadingReceipt(receiptId);
    }
  }, [getCachedReceipt, cacheReceipt, isReceiptLoading, startLoadingReceipt, finishLoadingReceipt]);

  /**
   * Adds a new receipt
   */
  const addReceipt = async (
    receipt: NewReceipt, 
    items: Omit<ReceiptItem, "receipt_id" | "id">[]
  ): Promise<Receipt | null> => {
    setIsLoading(true);
    try {
      const newReceipt = await createReceiptApi(receipt, items);
      if (newReceipt) {
        // Atualiza a lista e o cache
        setReceipts(prev => [newReceipt, ...prev]);
        cacheReceipt(newReceipt);
        toast({
          title: "Recibo criado com sucesso",
          variant: "default"
        });
      }
      return newReceipt;
    } catch (error) {
      console.error("Error adding receipt:", error);
      toast({
        title: "Erro ao adicionar recibo",
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Updates an existing receipt
   */
  const updateReceiptData = async (
    receiptId: string, 
    updates: Partial<Receipt>, 
    items: ReceiptItem[]
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await updateReceiptApi(receiptId, updates, items);
      if (success) {
        // Invalidar o cache para esse recibo
        invalidateCache(receiptId);
        // Refresh the receipts list
        await loadReceipts();
        
        toast({
          title: "Recibo atualizado com sucesso",
          variant: "default"
        });
      }
      return success;
    } catch (error) {
      console.error("Error updating receipt:", error);
      toast({
        title: "Erro ao atualizar recibo",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Deletes a receipt
   */
  const deleteReceiptData = async (receiptId: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await deleteReceiptApi(receiptId);
      if (success) {
        setReceipts(prev => prev.filter(receipt => receipt.id !== receiptId));
        // Remover do cache
        invalidateCache(receiptId);
        
        toast({
          title: "Recibo excluído com sucesso",
          variant: "default"
        });
      }
      return success;
    } catch (error) {
      console.error("Error deleting receipt:", error);
      toast({
        title: "Erro ao excluir recibo",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Load receipts on initial mount with cleanup
  useEffect(() => {
    loadReceipts();
    
    // Limpar o cache e timeouts quando o componente for desmontado
    return () => {
      cleanupTimeouts.current.forEach(timeout => clearTimeout(timeout));
      cleanupTimeouts.current.clear();
      clearCache();
    };
  }, []);

  return {
    receipts,
    isLoading,
    isReceiptLoading,
    loadReceipts,
    loadReceiptWithItems,
    addReceipt,
    updateReceipt: updateReceiptData,
    deleteReceipt: deleteReceiptData
  };
};
