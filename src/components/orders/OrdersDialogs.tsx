
import React from "react";
import EditOrderDialog from "@/components/orders/EditOrderDialog";
import ViewOrderDialog from "@/components/orders/ViewOrderDialog";
import DeleteOrderDialog from "@/components/orders/DeleteOrderDialog";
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
  isEditOrderDialogOpen?: boolean;
  setIsEditOrderDialogOpen?: (open: boolean) => void;
  isCreateOrderDialogOpen?: boolean;
  setIsCreateOrderDialogOpen?: (open: boolean) => void;
};

const OrdersDialogs = ({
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
  setIsCreateOrderDialogOpen
}: OrdersDialogsProps) => {
  // Determine if edit dialog should be open
  const isEditOpen = 
    isEditOrderDialogOpen || 
    isCreateOrderDialogOpen || 
    (isDialogOpen && !!editingOrder);
    
  // Function to control dialog closing
  const handleDialogChange = (open: boolean) => {
    if (setIsEditOrderDialogOpen && isEditOrderDialogOpen) {
      setIsEditOrderDialogOpen(open);
    }
    if (setIsCreateOrderDialogOpen && isCreateOrderDialogOpen) {
      setIsCreateOrderDialogOpen(open);
    }
    if (!open) {
      setIsDialogOpen(false);
    }
  };

  return (
    <>
      {/* Dialog para edição de pedido */}
      <EditOrderDialog 
        isOpen={isEditOpen}
        onOpenChange={handleDialogChange}
        order={editingOrder}
        onSubmitSuccess={onCloseDialog}
        isProcessingAction={isProcessingAction}
        key={editingOrder?.id || 'new-order'} // Add key to ensure proper component recreation when order changes
      />

      {/* Dialog para visualização de detalhes do pedido */}
      <ViewOrderDialog 
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        order={viewingOrder}
      />

      {/* AlertDialog para confirmar exclusão */}
      <DeleteOrderDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirmDelete={onConfirmDelete}
      />
    </>
  );
};

export default OrdersDialogs;
