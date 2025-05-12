
import React from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction
} from "@/components/ui/alert-dialog";

type DeleteOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirmDelete?: () => void; // Made optional
  // Added new props to match usage in OrdersDialogs.tsx
  onConfirm?: (id: string) => Promise<void>;
  isLoading?: boolean;
  orderId?: string;
};

export default function DeleteOrderDialog({
  isOpen,
  onOpenChange,
  onConfirmDelete,
  onConfirm,
  isLoading = false,
  orderId = ""
}: DeleteOrderDialogProps) {
  // Handle either onConfirmDelete or onConfirm with orderId
  const handleConfirm = () => {
    if (onConfirmDelete) {
      onConfirmDelete();
    } else if (onConfirm && orderId) {
      onConfirm(orderId);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
          <AlertDialogDescription>
            Você deseja realmente excluir este pedido? Esta ação é irreversível.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-8 px-3 rounded-md border border-gray-200">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 h-8 px-3 rounded-md"
            disabled={isLoading}
          >
            {isLoading ? "Excluindo..." : "Excluir"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
