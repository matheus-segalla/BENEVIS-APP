
import React, { useEffect } from "react";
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
  
  // Add CSS for print styling
  useEffect(() => {
    // Import the print styles
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/styles/enhanced-print.css';
    link.id = 'enhanced-print-styles';
    
    if (!document.getElementById('enhanced-print-styles')) {
      document.head.appendChild(link);
    }
    
    return () => {
      const existingLink = document.getElementById('enhanced-print-styles');
      if (existingLink) {
        existingLink.remove();
      }
    };
  }, []);
  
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
