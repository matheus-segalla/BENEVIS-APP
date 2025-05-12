
import React from "react";
import EditOrderDialog from "./EditOrderDialog";
import ViewOrderDialog from "./ViewOrderDialog";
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
  onConfirmDelete: () => void;
  isProcessingAction: boolean;
  isEditOrderDialogOpen: boolean;
  setIsEditOrderDialogOpen: (open: boolean) => void;
  isCreateOrderDialogOpen: boolean;
  setIsCreateOrderDialogOpen: (open: boolean) => void;
  isCreateReceiptDialogOpen?: boolean;
  setIsCreateReceiptDialogOpen?: (open: boolean) => void;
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
  isCreateReceiptDialogOpen,
  setIsCreateReceiptDialogOpen
}) => {
  return (
    <>
      {/* Create Order Dialog */}
      <EditOrderDialog
        isOpen={isCreateOrderDialogOpen}
        onOpenChange={setIsCreateOrderDialogOpen}
        onSubmitSuccess={onCloseDialog}
        isProcessingAction={isProcessingAction}
      />

      {/* Edit Order Dialog */}
      <EditOrderDialog
        isOpen={isEditOrderDialogOpen}
        onOpenChange={setIsEditOrderDialogOpen}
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
        onConfirm={onConfirmDelete}
        isLoading={isProcessingAction}
        orderType={viewingOrder?.is_receipt ? "receipt" : "order"}
      />
      
      {/* Create Receipt Dialog (optional, only added if props are provided) */}
      {isCreateReceiptDialogOpen !== undefined && setIsCreateReceiptDialogOpen && (
        <EditOrderDialog
          isOpen={isCreateReceiptDialogOpen}
          onOpenChange={setIsCreateReceiptDialogOpen}
          onSubmitSuccess={onCloseDialog}
          isProcessingAction={isProcessingAction}
          isReceipt={true}
        />
      )}
    </>
  );
};

export default OrdersDialogs;
