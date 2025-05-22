
import React from "react";
import { Button } from "@/components/ui/button";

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
    <div className="flex justify-end gap-2">
      {editMode && onReset && (
        <Button type="button" variant="secondary" onClick={onReset}>
          Restaurar
        </Button>
      )}
      <Button
        type="submit"
        disabled={isProcessingAction || isSubmitting}
      >
        {isSubmitting
          ? "Salvando..."
          : orderExists
            ? "Atualizar Pedido"
            : "Criar Pedido"}
      </Button>
    </div>
  );
};

export default OrderFormActions;
