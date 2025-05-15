
import React from "react";
import type { Order } from "@/types/orders";
import CreateOrderDialog from "./dialog/CreateOrderDialog";
import EditOrderDialog from "./EditOrderDialog";
import ViewOrderDialog from "./ViewOrderDialog";
import DeleteOrderDialog from "./DeleteOrderDialog";

type OrdersDialogsProps = {
  isDialogOpen: boolean;
  setIsDialogOpen: (isOpen: boolean) => void;
  editingOrder?: Order;
  onCloseDialog: () => void;
  isViewDialogOpen: boolean;
  setIsViewDialogOpen: (isOpen: boolean) => void;
  viewingOrder?: Order;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (isOpen: boolean) => void;
  onConfirmDelete: () => Promise<void>;
  isProcessingAction: boolean;
  isEditOrderDialogOpen: boolean;
  setIsEditOrderDialogOpen: (isOpen: boolean) => void;
  isCreateOrderDialogOpen: boolean;
  setIsCreateOrderDialogOpen: (isOpen: boolean) => void;
};

const OrdersDialogs: React.FC<OrdersDialogsProps> = ({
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
  setIsCreateOrderDialogOpen
}) => {
  return (
    <>
      {/* Create Order Dialog */}
      <CreateOrderDialog 
        isOpen={isCreateOrderDialogOpen} 
        onClose={() => {
          setIsCreateOrderDialogOpen(false);
          onCloseDialog();
        }}
      />

      {/* Edit Order Dialog */}
      <EditOrderDialog
        isOpen={isEditOrderDialogOpen}
        onOpenChange={(open) => {
          setIsEditOrderDialogOpen(open);
          if (!open) onCloseDialog();
        }}
        order={editingOrder}
        onSubmitSuccess={onCloseDialog}
        isProcessingAction={isProcessingAction}
      />

      {/* View Order Dialog */}
      <ViewOrderDialog
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        order={viewingOrder}
      />

      {/* Delete Order Dialog */}
      <DeleteOrderDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirmDelete={onConfirmDelete}
        isLoading={isProcessingAction}
      />
    </>
  );
};

export default OrdersDialogs;
