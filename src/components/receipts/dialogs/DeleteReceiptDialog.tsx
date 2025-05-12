
import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Receipt } from "@/types/receipts";

type DeleteReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onDelete: () => Promise<void>;
  receipt: Receipt | null;
};

const DeleteReceiptDialog: React.FC<DeleteReceiptDialogProps> = ({
  isOpen,
  onClose,
  onDelete,
  receipt,
}) => {
  const handleDelete = async () => {
    await onDelete();
    onClose();
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir Recibo</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir este recibo? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteReceiptDialog;
