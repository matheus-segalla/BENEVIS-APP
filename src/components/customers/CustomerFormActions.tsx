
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
    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
      {onCancel && (
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          Cancelar
        </Button>
      )}
      <Button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full sm:w-auto bg-customers-600 hover:bg-customers-700 text-white"
      >
        {isSubmitting ? "Salvando..." : isEditing ? "Atualizar" : "Adicionar"}
      </Button>
    </div>
  );
};

export default CustomerFormActions;
