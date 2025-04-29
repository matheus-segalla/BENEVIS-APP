import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import OrderForm from "@/components/orders/OrderForm";
import type { Order } from "@/types/orders";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order?: Order;
  onSubmitSuccess: () => void;
  isProcessingAction?: boolean;
};

const EditOrderDialog: React.FC<Props> = ({ isOpen, onOpenChange, order, onSubmitSuccess, isProcessingAction }) => {
  const [isDirty, setIsDirty] = useState(false); // <-- novo
  const [showLeaveConfirmDialog, setShowLeaveConfirmDialog] = useState(false); // <-- novo

  const handleDialogClose = (open: boolean) => {
    if (!open && isDirty) {
      setShowLeaveConfirmDialog(true);
    } else {
      onOpenChange(open);
    }
  };

  const handleConfirmLeave = () => {
    setIsDirty(false);
    setShowLeaveConfirmDialog(false);
    onOpenChange(false);
  };

  const handleCancelLeave = () => {
    setShowLeaveConfirmDialog(false);
  };

  useEffect(() => {
    if (!isOpen) {
      setIsDirty(false); // Resetar quando fecha
    }
  }, [isOpen]);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleDialogClose}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {order ? "Editar Pedido" : "Novo Pedido"}
            </DialogTitle>
          </DialogHeader>
          <OrderForm
            order={order}
            onSubmitSuccess={onSubmitSuccess}
            setFormDirty={setIsDirty} // <-- passamos função para o formulário marcar dirty
            isProcessingAction={isProcessingAction}
          />
        </DialogContent>
      </Dialog>

      {/* Modal para confirmar saída */}
      <AlertDialog open={showLeaveConfirmDialog} onOpenChange={setShowLeaveConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Alterações não salvas</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem alterações não salvas. Deseja realmente sair?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelLeave}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmLeave}>Sair sem salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default EditOrderDialog;
