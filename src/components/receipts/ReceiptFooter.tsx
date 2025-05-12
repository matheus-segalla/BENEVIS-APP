
import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/types/receipts";

type ReceiptFooterProps = {
  total: number;
  receipt?: Receipt;
  isSubmitting: boolean;
};

const ReceiptFooter: React.FC<ReceiptFooterProps> = ({ total, receipt, isSubmitting }) => {
  return (
    <div className="flex justify-between items-center mt-6 px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 shadow-sm">
      <div className="flex items-center space-x-2">
        <span className="text-gray-700 font-medium">Total:</span>
        <span className="text-xl font-bold text-blue-700">{formatCurrency(total)}</span>
      </div>
      <div className="space-x-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => window.history.back()}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          form="receipt-form"
          disabled={isSubmitting}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {receipt ? "Atualizar Recibo" : "Gerar Recibo"}
        </Button>
      </div>
    </div>
  );
};

export default ReceiptFooter;
