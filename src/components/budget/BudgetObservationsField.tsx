
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { BudgetFormSchema } from "./BudgetForm";

interface BudgetObservationsFieldProps {
  form: UseFormReturn<BudgetFormSchema>;
  onChange: () => void;
  compactMode?: boolean;
}

const BudgetObservationsField: React.FC<BudgetObservationsFieldProps> = ({ 
  form, 
  onChange,
  compactMode = false
}) => {
  return (
    <div className={compactMode ? "mb-2" : "mb-4"}>
      <label className="block text-sm font-medium mb-1">Observações</label>
      <Textarea
        {...form.register("observations", {
          onChange
        })}
        className="w-full"
        rows={compactMode ? 1 : 2}
      />
    </div>
  );
};

export default BudgetObservationsField;
