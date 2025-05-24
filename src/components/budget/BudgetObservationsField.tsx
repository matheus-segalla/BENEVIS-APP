
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { MessageCircle } from "lucide-react";
import { BudgetFormSchema } from "@/hooks/budget/budgetFormSchema";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

type BudgetObservationsFieldProps = {
  form: UseFormReturn<BudgetFormSchema>;
  onChange?: () => void;
};

const BudgetObservationsField: React.FC<BudgetObservationsFieldProps> = ({ 
  form,
  onChange 
}) => {
  return (
    <FormField
      control={form.control}
      name="observations"
      render={({ field }) => (
        <FormItem className="h-full">
          <FormLabel className="flex items-center gap-2 mb-2 text-budget-700">
            <MessageCircle className="h-4 w-4 text-budget-600" />
            Observações do orçamento
          </FormLabel>
          <FormControl>
            <Textarea
              placeholder="Observações gerais sobre o orçamento..."
              className="resize-none h-20 border-budget-100 focus-visible:ring-budget-500"
              {...field}
              onChange={(e) => {
                field.onChange(e);
                if (onChange) onChange();
              }}
            />
          </FormControl>
        </FormItem>
      )}
    />
  );
};

export default BudgetObservationsField;
