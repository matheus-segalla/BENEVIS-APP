
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import { Printer, FileCheck, ClipboardList, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

type ClearAccountSuccessDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onPrint: () => void;
  onViewHistory: () => void;
  onReturn: () => void;
  clearedAmount: number;
  customerName: string;
};

const ClearAccountSuccessDialog: React.FC<ClearAccountSuccessDialogProps> = ({
  isOpen,
  onClose,
  onPrint,
  onViewHistory,
  onReturn,
  clearedAmount,
  customerName,
}) => {
  const currentDate = format(new Date(), "dd/MM/yyyy 'às' HH:mm");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600">
            <FileCheck className="h-5 w-5" /> Conta quitada com sucesso!
          </DialogTitle>
          <DialogDescription>
            A conta de <strong>{customerName}</strong> foi quitada com sucesso.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-3">
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="flex flex-col gap-1">
              <div className="grid grid-cols-2">
                <span className="font-semibold">Cliente:</span>
                <span>{customerName}</span>
              </div>
              <div className="grid grid-cols-2">
                <span className="font-semibold">Data:</span>
                <span>{currentDate}</span>
              </div>
              <div className="grid grid-cols-2">
                <span className="font-semibold">Valor quitado:</span>
                <span className="font-bold text-green-600">{formatCurrency(clearedAmount)}</span>
              </div>
            </AlertDescription>
          </Alert>

          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-sm text-amber-800">
            <p>
              Um histórico desta conta foi armazenado e pode ser consultado na aba "Histórico".
              Todas as movimentações foram removidas e o saldo foi zerado.
            </p>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={onReturn}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            Voltar para conta
          </Button>
          <Button
            variant="outline"
            onClick={onViewHistory}
            className="w-full sm:w-auto"
          >
            <ClipboardList className="mr-1 h-4 w-4" />
            Ver histórico
          </Button>
          <Button
            onClick={onPrint}
            className="w-full sm:w-auto"
          >
            <Printer className="mr-1 h-4 w-4" />
            Imprimir comprovante
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ClearAccountSuccessDialog;
