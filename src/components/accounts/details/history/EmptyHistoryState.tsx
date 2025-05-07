
import React from "react";

type EmptyHistoryStateProps = {
  isLoading: boolean;
};

const EmptyHistoryState: React.FC<EmptyHistoryStateProps> = ({ isLoading }) => {
  if (isLoading) {
    return <div className="py-4">Carregando histórico...</div>;
  }
  
  return (
    <div className="text-muted-foreground py-4">
      Nenhum registro de quitação encontrado para este cliente.
    </div>
  );
};

export default EmptyHistoryState;
