import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Order } from "@/types/orders";
import { useIsMobile } from "@/hooks/use-mobile";
import OrderDialogHeader from "./dialog/OrderDialogHeader";
import OrderDialogContent from "./dialog/OrderDialogContent";
import OrderDialogFooter from "./dialog/OrderDialogFooter";
import { toast } from "sonner";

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
  const [formDirty, setFormDirty] = useState(false);
  const [isManualClient, setIsManualClient] = useState(false);
  const [discount, setDiscount] = useState<number>(0);
  const [dynamicTotal, setDynamicTotal] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isMobile = useIsMobile();
  
  // For the confirmation dialog
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Initialize discount when order changes or dialog opens
  useEffect(() => {
    if (order && isOpen) {
      setDiscount(order.discount || 0);
      setDynamicTotal(order.total || 0);
      // If it's an existing order with customer info but no customer_id, it's a manual client
      setIsManualClient(!order.customer_id && !!order.customer);
    } else if (!order && isOpen) {
      // Reset discount for new orders
      setDiscount(0);
      setDynamicTotal(0);
      setIsManualClient(false);
    }
  }, [order, isOpen]);

  // Reset form dirty state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormDirty(false);
      setPendingClose(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Effect to handle dialog closing after confirmation
  useEffect(() => {
    if (pendingClose && !showConfirmDialog) {
      onOpenChange(false);
      setPendingClose(false);
    }
  }, [pendingClose, showConfirmDialog, onOpenChange]);

  const handleOpenChange = (open: boolean) => {
    // If attempting to close and form is dirty, show confirmation
    if (!open && formDirty) {
      setShowConfirmDialog(true);
      return;
    }
    // Otherwise proceed with normal close
    onOpenChange(open);
  };

  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    setPendingClose(true);
  };

  const handleCancelClose = () => {
    setShowConfirmDialog(false);
  };

  const handleDiscountChange = (value: number) => {
    setDiscount(value);
    setFormDirty(true);
  };

  const handleTotalChange = (total: number) => {
    setDynamicTotal(total);
  };

  // Function to handle the form submission
  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      // Get the form element and submit it programmatically
      const formElement = document.getElementById('order-form') as HTMLFormElement;
      if (formElement) {
        const submitEvent = new Event('submit', { cancelable: true, bubbles: true });
        const success = formElement.dispatchEvent(submitEvent);
        
        if (!success) {
          toast.error("Validação falhou. Verifique os campos do formulário");
        }
      } else {
        console.error("Order form not found");
        toast.error("Não foi possível encontrar o formulário de pedido");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Ocorreu um erro ao salvar o pedido");
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = order ? "Editar Pedido" : "Novo Pedido";

  // Common content for both mobile and desktop
  const dialogContent = (
    <>
      <OrderDialogHeader 
        title={title}
        isManualClient={isManualClient}
        setIsManualClient={setIsManualClient}
        onClose={() => handleOpenChange(false)}
        showClientSwitch={!order || !order.customer_id} // Show the switch for new orders and manual client orders
      />
      
      <OrderDialogContent
        order={order}
        onSubmitSuccess={onSubmitSuccess}
        setFormDirty={setFormDirty}
        isProcessingAction={isProcessingAction || isSubmitting}
        isManualClient={isManualClient}
        discount={discount}
        setTotal={handleTotalChange}
      />
      
      <OrderDialogFooter 
        total={dynamicTotal}
        order={order}
        isProcessingAction={isProcessingAction || isSubmitting}
        discount={discount}
        onDiscountChange={handleDiscountChange}
        onSubmit={handleSubmit}
      />
    </>
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={handleOpenChange}>
          <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
            {dialogContent}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
            {dialogContent}
          </DialogContent>
        </Dialog>
      )}

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="border-2 border-orange-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-orange-700">Alterações não salvas</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Você tem alterações não salvas. Deseja realmente sair?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelClose} className="border-2 hover:bg-gray-100">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClose} className="bg-orange-600 hover:bg-orange-700">Sair sem salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default EditOrderDialog;
