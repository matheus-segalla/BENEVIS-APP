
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
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

type DeleteOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isLoading: boolean;
  orderType?: "order" | "receipt";
};

const DeleteOrderDialog: React.FC<DeleteOrderDialogProps> = ({
  isOpen,
  onOpenChange,
  onConfirm,
  isLoading,
  orderType = "order"
}) => {
  const typeLabel = orderType === "receipt" ? "recibo" : "pedido";
  
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-600">
            Confirma a exclusão?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600">
            Esta ação não pode ser desfeita. Este {typeLabel} será permanentemente excluído 
            do sistema junto com todos os seus itens.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={() => !isLoading && onOpenChange(false)}
            disabled={isLoading}
          >
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            {isLoading ? (
              <div className="flex items-center">
                <LoadingSpinner size={16} className="mr-2" />
                <span>Excluindo...</span>
              </div>
            ) : (
              `Excluir ${typeLabel}`
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteOrderDialog;
