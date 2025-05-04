
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { BudgetFormSchema } from "@/hooks/budget/useBudgetForm";

interface BudgetObservationsFieldProps {
  form: UseFormReturn<BudgetFormSchema>;
  value: string;
  onChange: (value: string) => void;
}

const BudgetObservationsField: React.FC<BudgetObservationsFieldProps> = ({ 
  value, 
  onChange 
}) => {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">Observações</label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-8 min-h-0 resize-none py-1.5"
        rows={1}
      />
    </div>
  );
};

export default BudgetObservationsField;
