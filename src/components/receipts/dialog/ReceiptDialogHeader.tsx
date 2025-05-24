
import React from "react";
import { FileEdit, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
type ReceiptDialogHeaderProps = {
  title: string;
  onClose: () => void;
};
const ReceiptDialogHeader: React.FC<ReceiptDialogHeaderProps> = ({
  title,
  onClose
}) => {
  const Icon = title.includes("Editar") ? FileEdit : Plus;
  return <div className="p-6 flex-shrink-0 border-b bg-gradient-to-r from-receipt-50 to-orange-50">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-receipt-700">
          <Icon className="h-5 w-5" />
          <h3 className="text-xl font-semibold">{title}</h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="rounded-full h-8 w-8 text-gray-500 hover:text-gray-700"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      
    </div>;
};
export default ReceiptDialogHeader;
