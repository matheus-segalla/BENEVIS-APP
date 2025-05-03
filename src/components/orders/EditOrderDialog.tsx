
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
import { useMediaQuery } from "@/hooks/use-mobile";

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
  const isMobile = useMediaQuery("(max-width: 768px)");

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
  const orderFormComponent = (
    <OrderForm
      order={order}
      onSubmitSuccess={onSubmitSuccess}
      setFormDirty={setFormDirty}
      isProcessingAction={isProcessingAction}
      isManualClient={isManualClient}
    />
  );

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={handleOpenChange}>
        <SheetContent className="w-full p-0 overflow-y-auto">
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">{title}</h3>
              {!order && (
                <div className="flex items-center gap-2">
                  <Label htmlFor="manual-mobile" className="text-sm">Cliente manual?</Label>
                  <Switch
                    id="manual-mobile"
                    checked={isManualClient}
                    onCheckedChange={setIsManualClient}
                  />
                </div>
              )}
            </div>
            {orderFormComponent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>{title}</DialogTitle>
            {!order && (
              <div className="flex items-center gap-2">
                <Label htmlFor="manual-desktop">Cliente manual?</Label>
                <Switch
                  id="manual-desktop"
                  checked={isManualClient}
                  onCheckedChange={setIsManualClient}
                />
              </div>
            )}
          </div>
        </DialogHeader>
        {orderFormComponent}
      </DialogContent>
    </Dialog>
  );
};

export default EditOrderDialog;
