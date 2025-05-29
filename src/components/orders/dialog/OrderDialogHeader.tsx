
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

  // Client controls component (switch + create button)
  const clientControlsComponent = showClientSwitch && (
    <div className="flex items-center gap-3">
      {/* Manual Client Switch */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2 bg-purple-50 rounded-full px-3 py-1 border border-purple-100">
            <Label 
              htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} 
              className="text-sm whitespace-nowrap text-purple-700 cursor-pointer"
            >
              Cliente manual?
            </Label>
            <Switch 
              id={isMobile ? "manual-mobile" : "manual-desktop"} 
              checked={isManualClient} 
              onCheckedChange={setIsManualClient} 
              className="data-[state=checked]:bg-purple-600" 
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
              variant="outline"
              size="sm"
              onClick={onCreateCustomer}
              className="flex items-center gap-2 bg-green-50 hover:bg-green-100 border-green-200 text-green-700 hover:text-green-800"
            >
              <UserPlus className="h-4 w-4" />
              {!isMobile && <span>Cadastrar Cliente</span>}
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
      variant="ghost" 
      size="icon" 
      onClick={onClose} 
      className="h-8 w-8 rounded-full bg-white shadow-sm border hover:bg-gray-100" 
      aria-label="Fechar"
    >
      <X className="h-4 w-4" />
    </Button>
  );

  return (
    <div className="p-6 flex-shrink-0 border-b bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-purple-700">
            <Icon className="h-5 w-5" />
            <h3 className="text-xl font-semibold">{title}</h3>
          </div>
          {clientControlsComponent}
        </div>
        {closeButton}
      </div>
    </div>
  );
};

export default OrderDialogHeader;
