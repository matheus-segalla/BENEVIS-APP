
import React from "react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/orders/SearchBar";
import DataVisibilityToggle from "@/components/dashboard/DataVisibilityToggle";

interface OrcamentosPageHeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onNewBudget: () => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  setIsManualClient: (isManual: boolean) => void;
}

const OrcamentosPageHeader: React.FC<OrcamentosPageHeaderProps> = ({
  searchTerm,
  setSearchTerm,
  onNewBudget,
  isProcessingAction,
  isManualClient,
  setIsManualClient
}) => {
  return (
    <>
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Orçamentos</h1>
        <div className="flex items-center gap-4">
          <DataVisibilityToggle
            isVisible={isManualClient}
            onToggleVisibility={() => setIsManualClient(!isManualClient)}
          />
          <Button
            onClick={onNewBudget}
            disabled={isProcessingAction}
          >
            Novo Orçamento
          </Button>
        </div>
      </div>

      <SearchBar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        placeholder="Buscar por nome do cliente..."
      />
    </>
  );
};

export default OrcamentosPageHeader;
