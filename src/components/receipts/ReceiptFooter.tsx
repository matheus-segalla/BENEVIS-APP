
import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import type { Receipt } from "@/types/receipts";

type ReceiptFooterProps = {
  total: number;
  receipt?: Receipt;
  isSubmitting?: boolean;
};

const ReceiptFooter: React.FC<ReceiptFooterProps> = ({ total, receipt, isSubmitting = false }) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <p className="font-medium text-gray-500">
          Total: <span className="text-lg font-bold">{formatCurrency(total)}</span>
        </p>
        {receipt?.id && (
          <p className="text-sm text-muted-foreground">
            Recibo #{receipt.id.substring(0, 8)} - 
            {receipt.receipt_date && format(receipt.receipt_date, 'dd/MM/yyyy')}
          </p>
        )}
      </div>
      <Button 
        type="submit" 
        className="w-full sm:w-auto" 
        disabled={isSubmitting}
      >
        {isSubmitting ? "Salvando..." : (receipt?.id ? "Atualizar Recibo" : "Emitir Recibo")}
      </Button>
    </div>
  );
};

export default ReceiptFooter;
