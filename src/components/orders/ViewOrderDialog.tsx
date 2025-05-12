
import React from "react";
import {
  Dialog,
  DialogContent
} from "@/components/ui/dialog";
import OrderDetails from "@/components/orders/OrderDetails";
import type { Order } from "@/types/orders";

type ViewOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  order?: Order;
};

export default function ViewOrderDialog({
  isOpen,
  onOpenChange,
  order
}: ViewOrderDialogProps) {
  const handleClose = () => {
    onOpenChange(false);
  };
  
  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        {order && (
          <OrderDetails
            order={order}
            onClose={handleClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
