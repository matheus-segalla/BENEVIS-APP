
import React from "react";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import type { Budget } from "@/types/budget";

interface BudgetActionButtonsProps {
  isSubmitting: boolean;
  isEditing: boolean;
  budget?: Budget;
  onTransformToOrder?: () => void;
}

const BudgetActionButtons: React.FC<BudgetActionButtonsProps> = ({
  isSubmitting,
  isEditing,
  budget,
  onTransformToOrder,
}) => {
  return (
      <div className="flex gap-3">
        {/* Transformar em Pedido button - only show for existing budgets with seller */}
        {isEditing && budget && budget.seller && onTransformToOrder && (
          <Button
            type="button"
            onClick={onTransformToOrder}
            disabled={isSubmitting}
            variant="outline"
            className="border-2 border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 hover:text-green-800 transition-all duration-200"
            aria-label="Transformar orçamento em pedido"
            title="Transformar orçamento em pedido"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Transformar em Pedido
          </Button>
        )}

      <Button
        type="submit"
        form="budget-form"
        disabled={isSubmitting}
        className="bg-gradient-to-r from-budget-600 to-budget-700 hover:from-budget-700 hover:to-budget-800 text-white font-medium px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
      >
        {isSubmitting ? "Salvando..." : isEditing ? "Atualizar Orçamento" : "Salvar Orçamento"}
      </Button>
    </div>
  );
};

export default BudgetActionButtons;
