
import React from "react";
import { Button } from "@/components/ui/button";

interface ActionButtonsProps {
  isSubmitting: boolean;
  isEditing: boolean;
}

const BudgetActionButtons: React.FC<ActionButtonsProps> = ({ isSubmitting, isEditing }) => {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 px-3 rounded-md border border-gray-200"
        onClick={() => window.print()}
      >
        Exportar PDF
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 px-3 rounded-md border border-gray-200"
        onClick={() => alert("Transformar em Pedido")}
      >
        Transformar em Pedido
      </Button>
      <Button 
        type="submit" 
        form="budget-form"
        disabled={isSubmitting}
        className="h-8 px-3 rounded-md"
      >
        {isEditing ? "Atualizar Orçamento" : "Salvar Orçamento"}
      </Button>
    </div>
  );
};

export default BudgetActionButtons;
