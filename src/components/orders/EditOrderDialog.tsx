
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import OrderForm from "@/components/orders/OrderForm";
import type { Order } from "@/types/orders";

type EditOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  order?: Order;
  onSubmitSuccess: () => void;
  isProcessingAction: boolean;
};

export default function EditOrderDialog({
  isOpen,
  onOpenChange,
  order,
  onSubmitSuccess,
  isProcessingAction
}: EditOrderDialogProps) {
  // Função para impedir que o diálogo se feche quando clicamos dentro dele
  const handleDialogClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  
  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => {
        // Só fecha se não estiver no modo de processamento
        if (!open && !isProcessingAction) {
          onOpenChange(false);
        }
      }}
      modal={true}
    >
      <DialogContent 
        className="max-w-4xl" 
        onPointerDownOutside={(e) => {
          // Impedir fechamento ao clicar fora
          e.preventDefault();
        }}
        onClick={handleDialogClick}
      >
        <DialogHeader>
          <DialogTitle>
            {order ? "Editar Pedido" : "Novo Pedido"}
          </DialogTitle>
          <DialogDescription>
            {order 
              ? "Edite os detalhes do pedido abaixo." 
              : "Preencha os detalhes do novo pedido abaixo."}
          </DialogDescription>
        </DialogHeader>
        <OrderForm
          order={order}
          onSubmitSuccess={onSubmitSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}
