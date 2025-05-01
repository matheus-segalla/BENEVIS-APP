
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import type { BudgetFormSchema } from "./BudgetForm";

interface BudgetObservationsFieldProps {
  form: UseFormReturn<BudgetFormSchema>;
  onChange: () => void;
}

const BudgetObservationsField: React.FC<BudgetObservationsFieldProps> = ({ 
  form, 
  onChange 
}) => {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">Observações</label>
      <Textarea
        {...form.register("observations", {
          onChange
        })}
        className="w-full"
        rows={2}
      />
    </div>
  );
};

export default BudgetObservationsField;
