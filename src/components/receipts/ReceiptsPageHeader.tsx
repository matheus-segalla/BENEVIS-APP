
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type ReceiptsPageHeaderProps = {
  onCreateNew: () => void;
};

const ReceiptsPageHeader: React.FC<ReceiptsPageHeaderProps> = ({ onCreateNew }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Recibos</h1>
        <p className="text-muted-foreground mt-1">
          Emita recibos avulsos para clientes sem cadastro.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={onCreateNew} className="ml-auto">
          <Plus className="mr-1 h-4 w-4" />
          Novo Recibo
        </Button>
      </div>
    </div>
  );
};

export default ReceiptsPageHeader;
