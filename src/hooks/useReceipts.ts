
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";
import { normalizeReceipt, normalizeReceiptItem } from "@/utils/normalizeReceipt";

export const useReceipts = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadReceipts = async (): Promise<Receipt[]> => {
    setIsLoading(true);
    try {
      console.log("Loading receipts...");
      const { data, error } = await supabase
        .from('receipts' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading receipts:', error);
        toast.error('Erro ao carregar recibos');
        return [];
      }

      if (data) {
        console.log(`${data.length} receipts loaded`);
        const normalizedReceipts = data.map(normalizeReceipt);
        setReceipts(normalizedReceipts);
        return normalizedReceipts;
      }
      
      return [];
    } catch (error) {
      console.error('Error loading receipts:', error);
      toast.error('Erro ao carregar recibos');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const loadReceiptWithItems = async (receiptId: string): Promise<Receipt | null> => {
    try {
      // Get receipt data
      const { data: receiptData, error: receiptError } = await supabase
        .from('receipts' as any)
        .select('*')
        .eq('id', receiptId)
        .single();
      
      if (receiptError || !receiptData) {
        console.error('Error loading receipt:', receiptError);
        toast.error('Erro ao carregar recibo');
        return null;
      }
      
      // Get receipt items
      const { data: itemsData, error: itemsError } = await supabase
        .from('receipt_items' as any)
        .select('*, product:products(*)')
        .eq('receipt_id', receiptId);
      
      if (itemsError) {
        console.error('Error loading receipt items:', itemsError);
      }
      
      const receipt = normalizeReceipt(receiptData);
      receipt.items = itemsData ? itemsData.map(normalizeReceiptItem) : [];
      
      return receipt;
    } catch (error) {
      console.error('Error loading receipt with items:', error);
      toast.error('Erro ao carregar detalhes do recibo');
      return null;
    }
  };

  const addReceipt = async (receipt: NewReceipt, items: Omit<ReceiptItem, "receipt_id" | "id">[]): Promise<Receipt | null> => {
    try {
      // Insert receipt
      const { data: receiptData, error: receiptError } = await supabase
        .from('receipts' as any)
        .insert([{
          client_name: receipt.client_name,
          client_phone: receipt.client_phone,
          client_address: receipt.client_address,
          receipt_date: receipt.receipt_date,
          total: receipt.total,
          observation: receipt.observation
        }])
        .select()
        .single();
      
      if (receiptError || !receiptData) {
        console.error('Error adding receipt:', receiptError);
        toast.error('Erro ao criar recibo');
        return null;
      }
      
      // Use a proper type assertion to ensure TypeScript recognizes the id property
      const receiptId = (receiptData as any).id;
      if (!receiptId) {
        console.error('Receipt created but no ID returned');
        toast.error('Erro ao criar recibo: ID inválido');
        return null;
      }
      
      // Insert receipt items
      if (items.length > 0) {
        const itemsToInsert = items.map(item => ({
          receipt_id: receiptId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          subtotal: item.subtotal,
          observation: item.observation
        }));
        
        const { error: itemsError } = await supabase
          .from('receipt_items' as any)
          .insert(itemsToInsert as any);
        
        if (itemsError) {
          console.error('Error adding receipt items:', itemsError);
          toast.error('Erro ao adicionar itens ao recibo');
          // Consider deleting the receipt if items failed
        }
      }
      
      const newReceipt = normalizeReceipt(receiptData);
      newReceipt.items = items as ReceiptItem[];
      
      setReceipts(prev => [newReceipt, ...prev]);
      toast.success('Recibo criado com sucesso');
      return newReceipt;
    } catch (error) {
      console.error('Error adding receipt:', error);
      toast.error('Erro ao criar recibo');
      return null;
    }
  };

  const updateReceipt = async (receiptId: string, updates: Partial<Receipt>, items: ReceiptItem[]): Promise<boolean> => {
    try {
      // Update receipt
      const { error: receiptError } = await supabase
        .from('receipts' as any)
        .update({
          client_name: updates.client_name,
          client_phone: updates.client_phone,
          client_address: updates.client_address,
          total: updates.total,
          observation: updates.observation
        })
        .eq('id', receiptId);
      
      if (receiptError) {
        console.error('Error updating receipt:', receiptError);
        toast.error('Erro ao atualizar recibo');
        return false;
      }
      
      // Delete existing items and insert new ones
      const { error: deleteError } = await supabase
        .from('receipt_items' as any)
        .delete()
        .eq('receipt_id', receiptId);
      
      if (deleteError) {
        console.error('Error deleting receipt items:', deleteError);
        toast.error('Erro ao atualizar itens do recibo');
        return false;
      }
      
      // Insert updated items
      if (items.length > 0) {
        const itemsToInsert = items.map(item => ({
          receipt_id: receiptId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          subtotal: item.subtotal,
          observation: item.observation
        }));
        
        const { error: insertError } = await supabase
          .from('receipt_items' as any)
          .insert(itemsToInsert as any);
        
        if (insertError) {
          console.error('Error inserting updated receipt items:', insertError);
          toast.error('Erro ao atualizar itens do recibo');
          return false;
        }
      }
      
      // Update local state
      setReceipts(prev => 
        prev.map(r => r.id === receiptId ? { ...r, ...updates, items } : r)
      );
      
      toast.success('Recibo atualizado com sucesso');
      return true;
    } catch (error) {
      console.error('Error updating receipt:', error);
      toast.error('Erro ao atualizar recibo');
      return false;
    }
  };

  const deleteReceipt = async (receiptId: string): Promise<boolean> => {
    try {
      // Delete receipt (items will cascade delete due to foreign key constraint)
      const { error } = await supabase
        .from('receipts' as any)
        .delete()
        .eq('id', receiptId);
      
      if (error) {
        console.error('Error deleting receipt:', error);
        toast.error('Erro ao excluir recibo');
        return false;
      }
      
      // Update local state
      setReceipts(prev => prev.filter(r => r.id !== receiptId));
      
      toast.success('Recibo excluído com sucesso');
      return true;
    } catch (error) {
      console.error('Error deleting receipt:', error);
      toast.error('Erro ao excluir recibo');
      return false;
    }
  };

  return {
    receipts,
    isLoading,
    loadReceipts,
    loadReceiptWithItems,
    addReceipt,
    updateReceipt,
    deleteReceipt
  };
};
