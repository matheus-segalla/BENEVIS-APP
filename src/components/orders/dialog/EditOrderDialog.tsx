
import React from "react";
import type { Order } from "@/types/orders";
import OrderDialogHeader from "./OrderDialogHeader";
import OrderDialogContent from "./OrderDialogContent";
import OrderDialogFooter from "./OrderDialogFooter";
import ResponsiveOrderDialog from "./ResponsiveOrderDialog";
import UnsavedChangesDialog from "./UnsavedChangesDialog";
import { DialogTitle } from "@/components/ui/dialog";
import { useEditOrderDialog } from "@/hooks/orders/useEditOrderDialog";

type EditOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order?: Order;
  onSubmitSuccess?: () => void;
  isProcessingAction?: boolean;
};

const EditOrderDialog = ({
  isOpen,
  onOpenChange,
  order,
  onSubmitSuccess,
  isProcessingAction = false
}: EditOrderDialogProps) => {
  const {
    // State
    setFormDirty,
    isManualClient,
    setIsManualClient,
    discount,
    dynamicTotal,
    showConfirmDialog,
    setShowConfirmDialog,
    isButtonDisabled,
    title,
    
    // Items management
    items,
    addItem,
    removeItem,
    updateItem,
    
    // Form
    form,
    
    // Handlers
    handleOpenChange,
    handleConfirmClose,
    handleCancelClose,
    handleDiscountChange,
    handleTotalChange,
    handleSubmit
  } = useEditOrderDialog(isOpen, onOpenChange, order, onSubmitSuccess, isProcessingAction);

  console.log("EditOrderDialog: Renderizando com", items.length, "itens");

  return (
    <>
      <ResponsiveOrderDialog isOpen={isOpen} onOpenChange={handleOpenChange}>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        
        <OrderDialogHeader 
          title={title}
          isManualClient={isManualClient}
          setIsManualClient={setIsManualClient}
          onClose={() => handleOpenChange(false)}
          showClientSwitch={!order || !order.customer_id}
        />
        
        <OrderDialogContent
          order={order}
          onSubmitSuccess={onSubmitSuccess}
          setFormDirty={setFormDirty}
          isProcessingAction={isButtonDisabled}
          isManualClient={isManualClient}
          discount={discount}
          setTotal={handleTotalChange}
          items={items}
          addItem={addItem}
          removeItem={removeItem}
          updateItem={updateItem}
          form={form}
        />
        
        <OrderDialogFooter 
          total={dynamicTotal}
          isProcessingAction={isButtonDisabled}
          discount={discount}
          onDiscountChange={handleDiscountChange}
          onSubmit={handleSubmit}
        />
      </ResponsiveOrderDialog>

      {/* Confirmation Dialog */}
      <UnsavedChangesDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmClose}
        onCancel={handleCancelClose}
      />
    </>
  );
};

export default EditOrderDialog;
