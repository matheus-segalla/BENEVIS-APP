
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
  isProcessingAction
}: OrdersDialogsProps) => {
  return (
    <>
      {/* Dialog para edição de pedido */}
      <EditOrderDialog 
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        order={editingOrder}
        onSubmitSuccess={onCloseDialog}
        isProcessingAction={isProcessingAction}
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
