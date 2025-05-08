
import React, { useState } from "react";
import { AnimatedContainer } from "@/components/ui/animated-container";
import AccountItemsTable from "../AccountItemsTable";
import AccountActions from "../sections/AccountActions";
import PaymentsAccordion from "../PaymentsAccordion";
import AddAccountProductForm from "../AddAccountProductForm";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { useData } from "@/context/DataContext";
import DeleteItemDialog from "../dialogs/DeleteItemDialog";
import EditItemDialog from "../dialogs/EditItemDialog";

type OverviewTabProps = {
  account: any;
  items: any[];
  payments: any[];
  customerName: string;
  onPaymentSuccess: () => void;
  onOpenPaymentHistory: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
  onDeletePayment: (paymentId: string) => void;
};

const OverviewTab: React.FC<OverviewTabProps> = ({
  account,
  items,
  payments,
  customerName,
  onPaymentSuccess,
  onOpenPaymentHistory,
  onOpenClearAccount,
  canClearAccount,
  onDeletePayment
}) => {
  const { products } = useData();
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

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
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
      onPaymentSuccess();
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
      onPaymentSuccess();
    } catch (err) {
      console.error("Error in update operation:", err);
      toast.error("Erro ao processar a operação");
    } finally {
      setIsSubmitting(false);
      setIsEditDialogOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Quick Actions Row */}
      <div className="flex justify-end gap-2">
        <AccountActions
          account={account}
          onPaymentSuccess={onPaymentSuccess}
          onOpenClearAccount={onOpenClearAccount}
          canClearAccount={canClearAccount}
          compact={true}
        />
      </div>

      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column - Payment Section */}
        <AnimatedContainer delay={100} className="space-y-6">
          {/* Payment Form */}
          <div className="bg-card rounded-lg border p-4">
            <h3 className="text-lg font-semibold mb-4">Registrar Pagamento</h3>
            <AccountActions
              account={account}
              onPaymentSuccess={onPaymentSuccess}
              onOpenClearAccount={onOpenClearAccount}
              canClearAccount={canClearAccount}
              compact={false}
              hideQuitar={true}
            />
          </div>
          
          {/* Payment History Section */}
          {payments && payments.length > 0 ? (
            <div className="bg-card rounded-lg border p-4">
              <h3 className="text-lg font-semibold mb-4">Pagamentos Recentes</h3>
              <PaymentsAccordion
                payments={payments.slice(0, 5)} // Show only the most recent payments
                customerName={customerName}
                onDeletePayment={onDeletePayment}
                showViewAll={payments.length > 5}
                onViewAll={onOpenPaymentHistory}
              />
            </div>
          ) : (
            <div className="bg-muted/30 rounded-lg border p-4 text-center">
              <p className="text-muted-foreground">Nenhum pagamento registrado</p>
            </div>
          )}
        </AnimatedContainer>
        
        {/* Right Column - Products Section */}
        <AnimatedContainer delay={200} className="space-y-6">
          {/* Add Product Form */}
          <div className="bg-card rounded-lg border p-4">
            <h3 className="text-lg font-semibold mb-4">Adicionar Produtos</h3>
            <AddAccountProductForm
              account={account}
              onSuccess={onPaymentSuccess}
              compact={true}
            />
          </div>
        </AnimatedContainer>
      </div>
      
      {/* Transactions Section - Full Width */}
      <AnimatedContainer delay={300} className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Movimentações</h2>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <AccountItemsTable 
            items={items}
            onEdit={handleOpenEditDialog}
            onDelete={handleOpenDeleteDialog}
          />
        </div>
      </AnimatedContainer>

      {/* Dialogs */}
      {selectedItem && (
        <>
          <DeleteItemDialog
            isOpen={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            onConfirmDelete={handleDeleteItem}
            isSubmitting={isSubmitting}
          />
          
          <EditItemDialog 
            isOpen={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            onSave={handleUpdateItem}
            isSubmitting={isSubmitting}
            productName={selectedItem?.product_id ? getProductName(selectedItem.product_id) : ''}
            editForm={editForm}
            setEditForm={setEditForm}
          />
        </>
      )}
    </div>
  );
};

export default OverviewTab;
