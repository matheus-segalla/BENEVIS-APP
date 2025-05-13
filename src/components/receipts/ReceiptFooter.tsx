
import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { Card } from "@/components/ui/card";

type ReceiptFooterProps = {
  total: number;
  receipt?: Receipt;
  isSubmitting?: boolean;
};

const ReceiptFooter: React.FC<ReceiptFooterProps> = ({ total, receipt, isSubmitting = false }) => {
  return (
    <Card className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border-receipt-100 bg-receipt-50/50">
      <div>
        <p className="font-medium text-receipt-800">
          Total: <span className="text-lg font-bold text-receipt-900">{formatCurrency(total)}</span>
        </p>
        {receipt?.id && (
          <p className="text-sm text-receipt-600">
            Recibo #{receipt.id.substring(0, 8)} - 
            {receipt.receipt_date && format(receipt.receipt_date, 'dd/MM/yyyy')}
          </p>
        )}
      </div>
      <Button 
        type="submit" 
        className="w-full sm:w-auto"
        disabled={isSubmitting}
        variant="receipt"
      >
        {isSubmitting ? "Salvando..." : (receipt?.id ? "Atualizar Recibo" : "Emitir Recibo")}
      </Button>
    </Card>
  );
};

export default ReceiptFooter;
