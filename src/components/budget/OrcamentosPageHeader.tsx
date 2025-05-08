
import React from "react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/orders/SearchBar";

interface OrcamentosPageHeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onCreateNew: () => void;
  isProcessingAction: boolean;
}

const OrcamentosPageHeader: React.FC<OrcamentosPageHeaderProps> = ({
  searchTerm,
  setSearchTerm,
  onCreateNew,
  isProcessingAction
}) => {
  return (
    <>
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Orçamentos</h1>
        <div className="flex items-center gap-4">
          <Button
            onClick={onCreateNew}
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
