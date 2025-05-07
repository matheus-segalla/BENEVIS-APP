
import React from "react";
import { Button } from "@/components/ui/button";

type AccountItemFormActionsProps = {
  onSubmit: () => Promise<void>;
  isSubmitting: boolean;
  itemCount: number;
};

const AccountItemFormActions: React.FC<AccountItemFormActionsProps> = ({
  onSubmit,
  isSubmitting,
  itemCount
}) => {
  if (itemCount === 0) {
    return null;
  }
  
  return (
    <div className="flex justify-start pt-4">
      <Button 
        onClick={onSubmit} 
        disabled={isSubmitting || itemCount === 0}
      >
        {isSubmitting ? "Adicionando..." : "Adicionar à conta"}
      </Button>
    </div>
  );
};

export default AccountItemFormActions;
