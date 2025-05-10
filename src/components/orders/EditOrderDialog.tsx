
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
import OrderForm from "./OrderForm";
import OrderFooter from "./OrderFooter";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import type { Order } from "@/types/orders";
import { useIsMobile } from "@/hooks/use-mobile";
import { FileEdit, Plus, X } from "lucide-react";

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
  const [formDirty, setFormDirty] = useState(false);
  const [isManualClient, setIsManualClient] = useState(false);
  const isMobile = useIsMobile();
  
  // For the confirmation dialog
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Reset form dirty state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormDirty(false);
      setPendingClose(false);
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

  const title = order ? "Editar Pedido" : "Novo Pedido";
  const Icon = order ? FileEdit : Plus;
  
  // Client switch component extracted for reuse
  const clientSwitchComponent = !order && (
    <div className="flex items-center gap-2 bg-blue-50 rounded-full px-3 py-1 border border-blue-100">
      <Label htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} className="text-sm whitespace-nowrap text-blue-700">
        Cliente manual?
      </Label>
      <Switch
        id={isMobile ? "manual-mobile" : "manual-desktop"}
        checked={isManualClient}
        onCheckedChange={setIsManualClient}
        className="data-[state=checked]:bg-blue-600"
      />
    </div>
  );
  
  const orderFormComponent = (
    <OrderForm
      order={order}
      onSubmitSuccess={onSubmitSuccess}
      setFormDirty={setFormDirty}
      isProcessingAction={isProcessingAction}
      isManualClient={isManualClient}
      hideSubmitButtons={true}
    />
  );

  // Improved close button with better positioning and styling
  const closeButtonComponent = (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => handleOpenChange(false)}
      className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-200 z-10"
      aria-label="Fechar"
    >
      <X className="h-4 w-4 text-gray-700" />
    </Button>
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={handleOpenChange}>
          <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
            <div className="p-6 flex-shrink-0 border-b bg-gradient-to-r from-blue-50 to-sky-50">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-blue-700">
                    <Icon className="h-5 w-5" />
                    <h3 className="text-xl font-semibold">{title}</h3>
                  </div>
                  {clientSwitchComponent}
                </div>
              </div>
              {closeButtonComponent}
            </div>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {orderFormComponent}
            </div>
            <div className="border-t p-6 bg-gradient-to-r from-gray-50 to-blue-50 flex-shrink-0 shadow-inner">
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
            <DialogHeader className="p-6 flex-shrink-0 border-b bg-gradient-to-r from-blue-50 to-sky-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-700">
                  <Icon className="h-5 w-5" />
                  <DialogTitle className="text-xl">{title}</DialogTitle>
                </div>
                {clientSwitchComponent}
              </div>
              {closeButtonComponent}
            </DialogHeader>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {orderFormComponent}
            </div>
            <div className="border-t p-6 bg-gradient-to-r from-gray-50 to-blue-50 flex-shrink-0 shadow-inner">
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
