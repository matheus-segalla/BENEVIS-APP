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
      </div>
      
    </div>;
};
export default ReceiptDialogHeader;