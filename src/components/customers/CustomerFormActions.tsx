
import React from "react";
import { Button } from "@/components/ui/button";

type CustomerFormActionsProps = {
  isSubmitting: boolean;
  isEditing: boolean;
  onCancel?: () => void;
};

const CustomerFormActions: React.FC<CustomerFormActionsProps> = ({
  isSubmitting,
  isEditing,
  onCancel,
}) => {
  return (
    <div className="flex justify-end gap-2">
      {onCancel && (
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
      )}
      <Button 
        type="submit" 
        disabled={isSubmitting}
        className="bg-construction-600 hover:bg-construction-700"
      >
        {isSubmitting ? "Salvando..." : isEditing ? "Atualizar" : "Adicionar"}
      </Button>
    </div>
  );
};

export default CustomerFormActions;
