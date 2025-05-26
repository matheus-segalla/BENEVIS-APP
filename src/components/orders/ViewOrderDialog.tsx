
import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent
} from "@/components/ui/dialog";
import OrderDetails from "@/components/orders/OrderDetails";
import type { Order } from "@/types/orders";
import DocumentViewHeader from "@/components/shared/DocumentViewHeader";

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
    link.href = '/src/styles/consolidated-print.css';
    link.id = 'consolidated-print-styles';
    
    if (!document.getElementById('consolidated-print-styles')) {
      document.head.appendChild(link);
    }
    
    return () => {
      const existingLink = document.getElementById('consolidated-print-styles');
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
      <DialogContent className="max-w-4xl h-[90vh] max-h-[90vh] p-0 flex flex-col">
        {order && (
          <>
            {/* Header without close button to avoid duplication */}
            <div className="p-3 border-b flex flex-col space-y-2 bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 flex-shrink-0">
              <div className="flex items-center justify-center">
                <h2 className="text-xl font-bold">Detalhes do Pedido</h2>
              </div>
            </div>
            
            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <OrderDetails
                order={order}
                onClose={handleClose}
              />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
