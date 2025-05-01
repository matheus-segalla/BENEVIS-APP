
import React from "react";

interface BudgetObservationsProps {
  observations?: string;
}

const BudgetObservations: React.FC<BudgetObservationsProps> = ({ observations }) => {
  if (!observations) return null;
  
  return (
    <div className="observations mt-4">
      <h3 className="font-bold">Observações:</h3>
      <p>{observations}</p>
    </div>
  );
};

export default BudgetObservations;
