
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import OrderDialogHeader from "./dialog/OrderDialogHeader";
import OrderDialogContent from "./dialog/OrderDialogContent";
import OrderDialogFooter from "./dialog/OrderDialogFooter";
import OrderDetails from "./OrderDetails";
import DeleteOrderDialog from "./DeleteOrderDialog";
import type { Order } from "@/types/orders";

type OrdersDialogsProps = {
  isDialogOpen: boolean;
  setIsDialogOpen: (open: boolean) => void;
  editingOrder?: Order;
  onCloseDialog: () => void;
  isViewDialogOpen: boolean;
  setIsViewDialogOpen: (open: boolean) => void;
  viewingOrder?: Order;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (open: boolean) => void;
  onConfirmDelete: (id: string) => Promise<void>;
  isProcessingAction: boolean;
  isEditOrderDialogOpen: boolean;
  setIsEditOrderDialogOpen: (open: boolean) => void;
  isCreateOrderDialogOpen: boolean;
  setIsCreateOrderDialogOpen: (open: boolean) => void;
  initialIsReceipt?: boolean;
};

const OrdersDialogs: React.FC<OrdersDialogsProps> = ({
  isDialogOpen,
  setIsDialogOpen,
  editingOrder,
  onCloseDialog,
  isViewDialogOpen,
  setIsViewDialogOpen,
  viewingOrder,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  onConfirmDelete,
  isProcessingAction,
  isEditOrderDialogOpen,
  setIsEditOrderDialogOpen,
  isCreateOrderDialogOpen,
  setIsCreateOrderDialogOpen,
  initialIsReceipt = false
}) => {
  const [formDirty, setFormDirty] = useState(false);
  
  // Clean up state when dialog closes
  useEffect(() => {
    if (!isDialogOpen) {
      setFormDirty(false);
    }
  }, [isDialogOpen]);

  // Ensure we have the correct orderId for deletion
  const orderIdToDelete = viewingOrder?.id || editingOrder?.id || "";

  return (
    <>
      {/* Main Order Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent 
          className="max-w-5xl max-h-[90vh] flex flex-col p-0" 
          onInteractOutside={(e) => {
            if (formDirty) {
              e.preventDefault();
            }
          }}
          onEscapeKeyDown={(e) => {
            if (formDirty) {
              e.preventDefault();
            }
          }}
        >
          <div className="p-4 border-b">
            <OrderDialogHeader 
              order={editingOrder} 
              isReceipt={initialIsReceipt || editingOrder?.isReceipt}
            />
          </div>
          
          <OrderDialogContent 
            order={editingOrder}
            onSubmitSuccess={() => setIsDialogOpen(false)}
            setFormDirty={setFormDirty}
            isProcessingAction={isProcessingAction}
            isManualClient={false}
            initialIsReceipt={initialIsReceipt || editingOrder?.isReceipt}
          />
          
          <OrderDialogFooter 
            onCancel={onCloseDialog} 
            formDirty={formDirty}
            isSubmitting={isProcessingAction}
          />
        </DialogContent>
      </Dialog>

      {/* View Order Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col overflow-hidden p-6">
          {viewingOrder && <OrderDetails order={viewingOrder} onClose={() => setIsViewDialogOpen(false)} />}
        </DialogContent>
      </Dialog>

      {/* Delete Order Dialog */}
      <DeleteOrderDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={onConfirmDelete}
        isLoading={isProcessingAction}
        orderId={orderIdToDelete}
      />
    </>
  );
};

export default OrdersDialogs;
