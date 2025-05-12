
import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Receipt } from "lucide-react";

interface ReceiptToggleProps {
  isReceipt: boolean;
  onToggle: (isReceipt: boolean) => void;
}

const ReceiptToggle: React.FC<ReceiptToggleProps> = ({ isReceipt, onToggle }) => {
  return (
    <div className="flex items-center space-x-2 bg-blue-50 p-2 rounded-md border border-blue-200 mb-4">
      <Receipt className="h-5 w-5 text-blue-600" />
      <Label htmlFor="receipt-mode" className="text-sm font-medium text-blue-800 flex-1">
        {isReceipt ? "Modo Recibo (sem obrigatoriedade de dados do cliente)" : "Modo Pedido"}
      </Label>
      <Switch
        id="receipt-mode"
        checked={isReceipt}
        onCheckedChange={onToggle}
      />
    </div>
  );
};

export default ReceiptToggle;
