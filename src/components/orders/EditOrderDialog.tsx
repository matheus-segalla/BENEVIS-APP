
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
} from "@/components/ui/dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import OrderForm from "./OrderForm";
import OrderFooter from "./OrderFooter";
import type { Order } from "@/types/orders";
import { useIsMobile } from "@/hooks/use-mobile";
import OrderDialogHeader from "./OrderDialogHeader";
import UnsavedChangesDialog from "./UnsavedChangesDialog";
import { useSellersData } from "@/hooks/orders/useSellersData";
import { useOrderDialog } from "@/hooks/orders/useOrderDialog";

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
  isProcessingAction
}: EditOrderDialogProps) => {
  const isMobile = useIsMobile();
  const { 
    formDirty, 
    setFormDirty, 
    showConfirmDialog, 
    setShowConfirmDialog, 
    isManualClient, 
    setIsManualClient, 
    handleOpenChange, 
    handleConfirmClose, 
    handleCancelClose 
  } = useOrderDialog(isOpen, onOpenChange);

  // Use empty string as initial seller to default to "Nenhum"
  const { sellers, selectedSeller, setSelectedSeller } = useSellersData(order?.seller || "");
  
  const title = order ? "Editar Pedido" : "Novo Pedido";
  
  const orderFormComponent = (
    <OrderForm
      order={order}
      onSubmitSuccess={onSubmitSuccess}
      setFormDirty={setFormDirty}
      isProcessingAction={isProcessingAction}
      isManualClient={isManualClient}
      hideSubmitButtons={true} // Hide buttons in form as we'll show them in footer
      seller={selectedSeller} // Pass selected seller to OrderForm
    />
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={handleOpenChange}>
          <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
            <div className="p-6 flex-shrink-0">
              <OrderDialogHeader
                title={title}
                isManualClient={isManualClient}
                onManualClientChange={setIsManualClient}
                selectedSeller={selectedSeller}
                onSellerChange={setSelectedSeller}
                sellers={sellers}
              />
            </div>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {orderFormComponent}
            </div>
            <div className="border-t p-6 bg-background flex-shrink-0">
              <OrderFooter 
                total={order?.total || 0} 
                order={order} 
                isSubmitting={isProcessingAction} 
              />
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
            <DialogHeader className="p-6 flex-shrink-0">
              <OrderDialogHeader
                title={title}
                isManualClient={isManualClient}
                onManualClientChange={setIsManualClient}
                selectedSeller={selectedSeller}
                onSellerChange={setSelectedSeller}
                sellers={sellers}
              />
            </DialogHeader>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {orderFormComponent}
            </div>
            <div className="border-t p-6 bg-background flex-shrink-0">
              <OrderFooter 
                total={order?.total || 0} 
                order={order} 
                isSubmitting={isProcessingAction} 
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Confirmation Dialog */}
      <UnsavedChangesDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirmClose={handleConfirmClose}
        onCancelClose={handleCancelClose}
      />
    </>
  );
};

export default EditOrderDialog;
