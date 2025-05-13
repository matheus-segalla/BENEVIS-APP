
import React from "react";
import { FileEdit, Plus, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type BudgetDialogHeaderProps = {
  title: string;
  isManualClient: boolean;
  setIsManualClient: (isManual: boolean) => void;
  onClose: () => void;
  showClientSwitch?: boolean;
};

const BudgetDialogHeader: React.FC<BudgetDialogHeaderProps> = ({
  title,
  isManualClient,
  setIsManualClient,
  onClose,
  showClientSwitch = true
}) => {
  const isMobile = useIsMobile();
  const Icon = title.includes("Editar") ? FileEdit : Plus;

  // Client switch component
  const clientSwitchComponent = showClientSwitch && (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-2 bg-budget-50 rounded-full px-3 py-1 border border-budget-100">
          <Label 
            htmlFor={isMobile ? "budget-manual-mobile" : "budget-manual-desktop"} 
            className="text-sm whitespace-nowrap text-budget-700 cursor-pointer"
          >
            Cliente manual?
          </Label>
          <Switch
            id={isMobile ? "budget-manual-mobile" : "budget-manual-desktop"}
            checked={isManualClient}
            onCheckedChange={setIsManualClient}
            className="data-[state=checked]:bg-budget-600"
          />
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-[250px]">
        <p className="text-sm">Criar orçamento com cliente que não está cadastrado no sistema</p>
      </TooltipContent>
    </Tooltip>
  );

  // Close button
  const closeButton = (
    <Button
      variant="ghost"
      size="icon"
      onClick={onClose}
      className="absolute right-4 top-4 h-8 w-8 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-budget-200 z-10"
      aria-label="Fechar"
    >
      <X className="h-4 w-4 text-gray-700" />
    </Button>
  );

  return (
    <div className="p-6 flex-shrink-0 border-b bg-gradient-to-r from-budget-50 to-purple-50">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-budget-700">
            <Icon className="h-5 w-5" />
            <h3 className="text-xl font-semibold">{title}</h3>
          </div>
          {clientSwitchComponent}
        </div>
      </div>
      {closeButton}
    </div>
  );
};

export default BudgetDialogHeader;
