
import React from "react";
import { FileEdit, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type ReceiptDialogHeaderProps = {
  title: string;
  onClose: () => void;
};

const ReceiptDialogHeader: React.FC<ReceiptDialogHeaderProps> = ({
  title,
  onClose,
}) => {
  const Icon = title.includes("Editar") ? FileEdit : Plus;

  return (
    <div className="p-6 flex-shrink-0 border-b bg-gradient-to-r from-receipt-50 to-orange-50">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-receipt-700">
          <Icon className="h-5 w-5" />
          <h3 className="text-xl font-semibold">{title}</h3>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={onClose}
        className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-receipt-200 z-10"
        aria-label="Fechar"
      >
        <X className="h-4 w-4 text-gray-700" />
      </Button>
    </div>
  );
};

export default ReceiptDialogHeader;
