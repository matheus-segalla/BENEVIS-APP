
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { BudgetFormSchema } from "@/hooks/budget/useBudgetForm";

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
        className="w-full h-8 min-h-0 resize-none py-1.5"
        rows={1}
      />
    </div>
  );
};

export default BudgetObservationsField;
