
import React from "react";
import PageHeader from "@/components/shared/PageHeader";

type ReceiptsPageHeaderProps = {
  onCreateNew: () => void;
};

const ReceiptsPageHeader: React.FC<ReceiptsPageHeaderProps> = ({ onCreateNew }) => {
  return (
    <PageHeader
      title="Recibos"
      description="Emita recibos avulsos para clientes sem cadastro."
      onCreateNew={onCreateNew}
      createButtonText="Novo Recibo"
      buttonVariant="receipt"
    />
  );
};

export default ReceiptsPageHeader;
