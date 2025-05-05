
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import OrderForm from "./OrderForm";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Order } from "@/types/orders";
import { useIsMobile } from "@/hooks/use-mobile";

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

  // Reset form dirty state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormDirty(false);
    }
  }, [isOpen]);

  const handleOpenChange = (open: boolean) => {
    // Prevent closing if form is dirty (handle this in a more sophisticated way in production)
    if (!open && formDirty) {
      const confirm = window.confirm(
        "Você tem alterações não salvas. Deseja realmente sair?"
      );
      if (!confirm) return;
    }
    onOpenChange(open);
  };

  const title = order ? "Editar Pedido" : "Novo Pedido";
  
  // Client switch component extracted for reuse
  const clientSwitchComponent = !order && (
    <div className="flex items-center gap-2">
      <Label htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} className="text-sm whitespace-nowrap">
        Cliente manual?
      </Label>
      <Switch
        id={isMobile ? "manual-mobile" : "manual-desktop"}
        checked={isManualClient}
        onCheckedChange={setIsManualClient}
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
      hideSubmitButtons={true} // Hide buttons in form as we'll show them in footer
    />
  );

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={handleOpenChange}>
        <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
          <div className="p-6 flex-shrink-0">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <h3 className="text-xl font-semibold">{title}</h3>
                {clientSwitchComponent}
              </div>
            </div>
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
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
        <DialogHeader className="p-6 flex-shrink-0">
          <div className="flex items-center">
            <DialogTitle className="mr-4">{title}</DialogTitle>
            {clientSwitchComponent}
          </div>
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
  );
};

export default EditOrderDialog;
