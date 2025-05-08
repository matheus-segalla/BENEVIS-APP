
import React from "react";
import { useData } from "@/context/DataContext";
import DeleteItemDialog from "../dialogs/DeleteItemDialog";
import EditItemDialog from "../dialogs/EditItemDialog";
import QuickActions from "./overview/QuickActions";
import PaymentSection from "./overview/PaymentSection";
import ProductsSection from "./overview/ProductsSection";
import TransactionsSection from "./overview/TransactionsSection";
import { useItemDialogs } from "./overview/useItemDialogs";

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
  
  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };
  
  const {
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
  } = useItemDialogs(account, onPaymentSuccess, getProductName);

  return (
    <div className="space-y-8">
      {/* Quick Actions Row */}
      <QuickActions 
        account={account}
        onPaymentSuccess={onPaymentSuccess}
        onOpenClearAccount={onOpenClearAccount}
        canClearAccount={canClearAccount}
      />

      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column - Payment Section */}
        <PaymentSection 
          account={account}
          payments={payments}
          customerName={customerName}
          onPaymentSuccess={onPaymentSuccess}
          onOpenClearAccount={onOpenClearAccount}
          canClearAccount={canClearAccount}
          onOpenPaymentHistory={onOpenPaymentHistory}
          onDeletePayment={onDeletePayment}
        />
        
        {/* Right Column - Products Section */}
        <ProductsSection 
          account={account}
          onSuccess={onPaymentSuccess}
        />
      </div>
      
      {/* Transactions Section - Full Width */}
      <TransactionsSection 
        items={items}
        onEdit={handleOpenEditDialog}
        onDelete={handleOpenDeleteDialog}
      />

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
            productName={getProductNameForItem(selectedItem)}
            editForm={editForm}
            setEditForm={setEditForm}
          />
        </>
      )}
    </div>
  );
};

export default OverviewTab;
