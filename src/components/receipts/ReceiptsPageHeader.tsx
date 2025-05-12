
import React from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Loader2, Plus } from "lucide-react";

type ReceiptsPageHeaderProps = {
  onCreateNew: () => void;
  isProcessingAction: boolean;
};

const ReceiptsPageHeader: React.FC<ReceiptsPageHeaderProps> = ({
  onCreateNew,
  isProcessingAction
}) => {
  return (
    <PageHeader
      title="Recibos"
      description="Gerencie seus recibos e imprima-os para seus clientes."
      action={
        <Button 
          onClick={onCreateNew} 
          disabled={isProcessingAction}
          className="gap-1"
        >
          {isProcessingAction ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Novo Recibo
        </Button>
      }
    />
  );
};

export default ReceiptsPageHeader;
