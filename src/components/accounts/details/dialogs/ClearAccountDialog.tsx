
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
          <AlertDialogTitle>Quitar conta com pagamento final?</AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <Alert className="bg-green-50 border-green-200">
              <BanknoteIcon className="text-green-600" />
              <AlertDescription className="pt-1">
                <p className="font-bold text-green-800 mb-1">
                  Será registrado um pagamento de: {formatCurrency(balance)}
                </p>
                <p className="text-sm text-green-700">
                  Este pagamento quitará completamente a conta, zerando o saldo.
                </p>
              </AlertDescription>
            </Alert>
            
            <p>Esta ação irá:</p>
            <ul className="list-disc ml-6 space-y-1">
              <li>Registrar um pagamento final de quitação no valor restante</li>
              <li>Zerar o saldo da conta</li>
              <li>Mover todas as movimentações para o histórico da conta</li>
              <li>Deixar a conta atual limpa para novas movimentações</li>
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
            className="bg-green-600 hover:bg-green-700"
          >
            {isSubmitting ? "Processando..." : "Sim, quitar conta"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ClearAccountDialog;
