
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
import { formatCurrency } from "@/lib/format";

type ClearAccountDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isSubmitting: boolean;
  balance: number;
};

const ClearAccountDialog: React.FC<ClearAccountDialogProps> = ({
  isOpen,
  onOpenChange,
  onConfirm,
  isSubmitting,
  balance,
}) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Quitar conta?</AlertDialogTitle>
          <AlertDialogDescription>
            Você está prestes a quitar o saldo de {formatCurrency(balance)} desta conta.
            <br /><br />
            Esta ação irá:
            <ul className="list-disc ml-6 mt-2">
              <li>Gerar um histórico das movimentações da conta</li>
              <li>Zerar o saldo da conta</li>
              <li>Remover todas as movimentações atuais</li>
            </ul>
            <br />
            Você deseja prosseguir?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isSubmitting ? "Processando..." : "Sim, quitar conta"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ClearAccountDialog;
