
import React from "react";
import { FileEdit, Plus, X, Receipt } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";

type OrderDialogHeaderProps = {
  title: string;
  isManualClient: boolean;
  setIsManualClient: (isManual: boolean) => void;
  onClose: () => void;
  showClientSwitch?: boolean;
  isReceipt?: boolean;
};

const OrderDialogHeader: React.FC<OrderDialogHeaderProps> = ({
  title,
  isManualClient,
  setIsManualClient,
  onClose,
  showClientSwitch = true,
  isReceipt = false
}) => {
  const isMobile = useIsMobile();
  let Icon = title.includes("Editar") ? FileEdit : Plus;
  
  if (isReceipt) {
    Icon = Receipt;
  }

  // Client switch component
  const clientSwitchComponent = showClientSwitch && !isReceipt && (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-2 bg-blue-50 rounded-full px-3 py-1 border border-blue-100">
          <Label 
            htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} 
            className="text-sm whitespace-nowrap text-blue-700 cursor-pointer"
          >
            Cliente manual?
          </Label>
          <Switch
            id={isMobile ? "manual-mobile" : "manual-desktop"}
            checked={isManualClient}
            onCheckedChange={setIsManualClient}
            className="data-[state=checked]:bg-blue-600"
          />
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-[250px]">
        <p className="text-sm">Criar pedido com cliente que não está cadastrado no sistema</p>
      </TooltipContent>
    </Tooltip>
  );

  // Close button
  const closeButton = (
    <Button
      variant="ghost"
      size="icon"
      onClick={onClose}
      className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-200 z-10"
      aria-label="Fechar"
    >
      <X className="h-4 w-4 text-gray-700" />
    </Button>
  );

  // Receipt badge
  const receiptBadge = isReceipt && (
    <Badge 
      variant="outline" 
      className="bg-amber-100 text-amber-700 border-amber-200 ml-2"
    >
      Recibo
    </Badge>
  );

  return (
    <div className={`p-6 flex-shrink-0 border-b ${
      isReceipt 
        ? "bg-gradient-to-r from-amber-50 to-yellow-50" 
        : "bg-gradient-to-r from-blue-50 to-sky-50"
    }`}>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-blue-700">
            <Icon className={`h-5 w-5 ${isReceipt ? "text-amber-700" : "text-blue-700"}`} />
            <h3 className={`text-xl font-semibold ${isReceipt ? "text-amber-700" : "text-blue-700"}`}>
              {title}
              {receiptBadge}
            </h3>
          </div>
          {clientSwitchComponent}
        </div>
      </div>
      {closeButton}
    </div>
  );
};

export default OrderDialogHeader;
