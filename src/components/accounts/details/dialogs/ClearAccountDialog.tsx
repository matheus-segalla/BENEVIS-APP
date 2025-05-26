
import React, { useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BanknoteIcon } from "lucide-react";

type ClearAccountDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (shouldPrint: boolean) => void;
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
  const [shouldPrint, setShouldPrint] = useState(true);

  const handleConfirm = () => {
    onConfirm(shouldPrint);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Quitar conta?</AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <Alert className="bg-red-50 border-red-200">
              <BanknoteIcon className="text-red-600" />
              <AlertDescription className="pt-1">
                <p className="font-bold text-red-800 mb-1">
                  Valor a ser quitado: {formatCurrency(balance)}
                </p>
                <p className="text-sm text-red-700">
                  Após a quitação, o saldo será zerado e um histórico será gerado.
                </p>
              </AlertDescription>
            </Alert>
            
            <p>Esta ação irá:</p>
            <ul className="list-disc ml-6 space-y-1">
              <li>Gerar um histórico das movimentações da conta</li>
              <li>Zerar o saldo da conta</li>
              <li>Remover todas as movimentações atuais</li>
            </ul>
            
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox 
                id="print-receipt" 
                checked={shouldPrint}
                onCheckedChange={(checked) => setShouldPrint(checked as boolean)}
              />
              <label 
                htmlFor="print-receipt" 
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Imprimir comprovante de quitação
              </label>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleConfirm}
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
