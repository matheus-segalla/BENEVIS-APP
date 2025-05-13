
import { Button } from "@/components/ui/button";
import { Download, GitPullRequestArrow, Printer } from "lucide-react";
import { cn } from "@/lib/utils";

interface BudgetPrintActionsProps {
  onDownloadPDF: () => void;
  onPrint: () => void;
  onClose: () => void;
  onTransformToOrder?: () => void;
  className?: string;
}

const BudgetPrintActions = ({
  onDownloadPDF,
  onPrint,
  onClose,
  onTransformToOrder,
  className
}: BudgetPrintActionsProps) => {
  // Don't render anything if no actions are provided
  if (!onDownloadPDF && !onPrint && !onTransformToOrder) return null;
  
  return (
    <div className={cn("flex justify-end gap-2 flex-wrap", className)}>
      {onTransformToOrder && (
        <ActionButton 
          variant="budget" 
          onClick={onTransformToOrder}
          icon={<GitPullRequestArrow />}
          label="Transformar em Pedido"
        />
      )}
      
      <ActionButton 
        variant="outline" 
        onClick={onDownloadPDF} 
        icon={<Download />}
        label="Baixar PDF" 
      />
      
      <ActionButton 
        variant="outline" 
        onClick={onPrint} 
        icon={<Printer />}
        label="Imprimir" 
      />
    </div>
  );
};

// Helper component for action buttons to reduce repetition
interface ActionButtonProps {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  variant: "outline" | "budget";
}

const ActionButton = ({ onClick, icon, label, variant }: ActionButtonProps) => (
  <Button variant={variant} onClick={onClick} className="flex items-center gap-2">
    {icon}
    {label}
  </Button>
);

export default BudgetPrintActions;
