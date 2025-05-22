
import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OrderFormActionsProps = {
  editMode: boolean;
  isSubmitting: boolean;
  isProcessingAction: boolean;
  orderExists: boolean;
  onReset?: () => void;
  hidden?: boolean;
};

const OrderFormActions: React.FC<OrderFormActionsProps> = ({
  editMode,
  isSubmitting,
  isProcessingAction,
  orderExists,
  onReset,
  hidden = false
}) => {
  // If hidden is true, don't render anything
  if (hidden) return null;

  return (
    <Card className="p-4 shadow-md border-blue-100 hover:shadow-lg transition-shadow">
      <div className="flex justify-end gap-2">
        {editMode && onReset && (
          <Button type="button" variant="secondary" onClick={onReset} className="bg-blue-100 hover:bg-blue-200 text-blue-800">
            Restaurar
          </Button>
        )}
        <Button
          type="submit"
          disabled={isProcessingAction || isSubmitting}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {isSubmitting
            ? "Salvando..."
            : orderExists
              ? "Atualizar Pedido"
              : "Criar Pedido"}
        </Button>
      </div>
    </Card>
  );
};

export default OrderFormActions;
