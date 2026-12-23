
import React from "react";
import { FileEdit, Plus, X, UserPlus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type OrderDialogHeaderProps = {
  title: string;
  isManualClient: boolean;
  setIsManualClient: (isManual: boolean) => void;
  onClose: () => void;
  showClientSwitch?: boolean;
  onCreateCustomer?: () => void;
};

const OrderDialogHeader: React.FC<OrderDialogHeaderProps> = ({
  title,
  isManualClient,
  setIsManualClient,
  onClose,
  showClientSwitch = true,
  onCreateCustomer
}) => {
  const isMobile = useIsMobile();
  const Icon = title.includes("Editar") ? FileEdit : Plus;

  const clientControlsComponent = showClientSwitch && (
    <div className="flex flex-wrap items-center gap-2">
      {/* Manual Client Switch */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2 bg-white/80 rounded-full px-3 py-1.5 border border-orders-200">
            <Label 
              htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} 
              className="text-xs sm:text-sm whitespace-nowrap text-orders-800 cursor-pointer"
            >
              Cliente manual?
            </Label>
            <Switch 
              id={isMobile ? "manual-mobile" : "manual-desktop"} 
              checked={isManualClient} 
              onCheckedChange={setIsManualClient} 
              className="data-[state=checked]:bg-orders-600" 
            />
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-[250px]">
          <p className="text-sm">Criar pedido com cliente que não está cadastrado no sistema</p>
        </TooltipContent>
      </Tooltip>

      {/* Create Customer Button */}
      {onCreateCustomer && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCreateCustomer}
              className="flex items-center gap-1.5 bg-green-50 hover:bg-green-100 border-green-200 text-green-700 hover:text-green-800 h-10 sm:h-9"
            >
              <UserPlus className="h-4 w-4" />
              <span className="text-xs sm:text-sm">{isMobile ? "Novo" : "Cadastrar Cliente"}</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p className="text-sm">Cadastrar novo cliente rapidamente</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );

  // Close button
  const closeButton = (
    <Button 
      type="button"
      variant="ghost" 
      size="icon" 
      onClick={onClose} 
      className="h-10 w-10 rounded-full bg-white shadow-sm border border-orders-200 hover:bg-orders-50 shrink-0" 
      aria-label="Fechar"
    >
      <X className="h-4 w-4" />
    </Button>
  );

  return (
    <div className="p-4 sm:p-5 pt-safe flex-shrink-0 border-b bg-gradient-to-r from-orders-50 to-orders-100 border-orders-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-orders-800 min-w-0">
            <Icon className="h-5 w-5 shrink-0" />
            <h3 className="text-lg sm:text-xl font-semibold truncate">{title}</h3>
          </div>
          {isMobile && closeButton}
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3">
          {clientControlsComponent}
          {!isMobile && closeButton}
        </div>
      </div>
    </div>
  );
};

export default OrderDialogHeader;
