
import React from "react";
import { Plus, X, UserPlus } from "lucide-react";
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

  // Client controls component (switch + create button)
  const clientControlsComponent = showClientSwitch && (
    <div className="flex items-center gap-3">
      {/* Manual Client Switch */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2 bg-orders-50 rounded-full px-3 py-1 border border-orders-100">
            <Label 
              htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} 
              className="text-sm whitespace-nowrap text-orders-700 cursor-pointer"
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
              variant="outline"
              size="sm"
              onClick={onCreateCustomer}
              className="flex items-center gap-2 bg-orders-50 hover:bg-orders-100 border-orders-200 text-orders-700 hover:text-orders-800"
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

  return (
    <div className="flex justify-between items-center p-4">
      <div className="flex items-center gap-4">
        {clientControlsComponent}
      </div>
    </div>
  );
};

export default OrderDialogHeader;
