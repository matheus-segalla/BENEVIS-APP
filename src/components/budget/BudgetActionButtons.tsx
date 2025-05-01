
import React from "react";
import { Button } from "@/components/ui/button";

interface ActionButtonsProps {
  isSubmitting: boolean;
  isEditing: boolean;
}

const BudgetActionButtons: React.FC<ActionButtonsProps> = ({ isSubmitting, isEditing }) => {
  return (
    <div className="flex flex-wrap justify-between items-center gap-2 w-full">
      <Button 
        type="submit" 
        form="budget-form"
        disabled={isSubmitting}
      >
        {isEditing ? "Atualizar Orçamento" : "Salvar Orçamento"}
      </Button>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => window.print()} size="sm">
          Exportar PDF
        </Button>
        <Button
          type="button"
          variant="default"
          onClick={() => alert("Transformar em Pedido")}
          size="sm"
        >
          Transformar em Pedido
        </Button>
      </div>
    </div>
  );
};

export default BudgetActionButtons;
