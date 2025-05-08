
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

export const useItemDialogs = (account: any, onSuccess: () => void, getProductName: (id: string) => string) => {
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editForm, setEditForm] = useState({
    quantity: 0,
    unit_price: 0,
    retirada_por: "",
  });

  const handleOpenDeleteDialog = (item: any) => {
    setSelectedItem(item);
    setIsDeleteDialogOpen(true);
  };

  const handleOpenEditDialog = (item: any) => {
    setSelectedItem(item);
    setEditForm({
      quantity: item.quantity || 0,
      unit_price: item.unit_price || 0,
      retirada_por: item.retirada_por || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteItem = async () => {
    if (!selectedItem) return;
    
    setIsSubmitting(true);
    try {
      // Revert the impact of this item on account balance
      const newBalance = account.balance - (selectedItem.type === 'debit' ? selectedItem.amount : -selectedItem.amount);
      
      // Update account balance
      const { error: updateAccountError } = await supabase
        .from('accounts')
        .update({ balance: newBalance })
        .eq('id', account.id);
        
      if (updateAccountError) {
        console.error("Error updating account balance:", updateAccountError);
        toast.error("Erro ao atualizar o saldo da conta");
        return;
      }
      
      // Delete the item
      const { error: deleteItemError } = await supabase
        .from('account_items')
        .delete()
        .eq('id', selectedItem.id);
        
      if (deleteItemError) {
        console.error("Error deleting account item:", deleteItemError);
        toast.error("Erro ao excluir item da conta");
        return;
      }
      
      toast.success("Item removido com sucesso");
      onSuccess();
    } catch (err) {
      console.error("Error in delete operation:", err);
      toast.error("Erro ao processar a operação");
    } finally {
      setIsSubmitting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!selectedItem) return;
    
    setIsSubmitting(true);
    try {
      const newSubtotal = editForm.quantity * editForm.unit_price;
      
      // Calculate the difference in amount
      const amountDifference = newSubtotal - selectedItem.amount;
      
      // Update account balance
      const newBalance = account.balance + (selectedItem.type === 'debit' ? amountDifference : -amountDifference);
      
      const { error: updateAccountError } = await supabase
        .from('accounts')
        .update({ balance: newBalance })
        .eq('id', account.id);
        
      if (updateAccountError) {
        console.error("Error updating account balance:", updateAccountError);
        toast.error("Erro ao atualizar o saldo da conta");
        return;
      }
      
      // Update the item
      const { error: updateItemError } = await supabase
        .from('account_items')
        .update({
          quantity: editForm.quantity,
          unit_price: editForm.unit_price,
          amount: newSubtotal,
          retirada_por: editForm.retirada_por || null
        })
        .eq('id', selectedItem.id);
        
      if (updateItemError) {
        console.error("Error updating account item:", updateItemError);
        toast.error("Erro ao atualizar item da conta");
        return;
      }
      
      toast.success("Item atualizado com sucesso");
      onSuccess();
    } catch (err) {
      console.error("Error in update operation:", err);
      toast.error("Erro ao processar a operação");
    } finally {
      setIsSubmitting(false);
      setIsEditDialogOpen(false);
    }
  };

  const getProductNameForItem = (item: any) => {
    return item?.product_id ? getProductName(item.product_id) : '';
  };

  return {
    selectedItem,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isEditDialogOpen,
    setIsEditDialogOpen,
    isSubmitting,
    editForm,
    setEditForm,
    handleOpenDeleteDialog,
    handleOpenEditDialog,
    handleDeleteItem,
    handleUpdateItem,
    getProductNameForItem
  };
};
