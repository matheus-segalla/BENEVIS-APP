
import React from "react";
import { Control, Controller } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type ObservationsFieldProps = {
  control: Control<any>;
  name?: string;
  label?: string;
  placeholder?: string;
};

const BudgetObservationsField: React.FC<ObservationsFieldProps> = ({
  control,
  name = "observations",
  label = "Observação do item (opcional)",
  placeholder = "Ex: 4 caixas, vermelho, 50m², etc."
}) => {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Textarea
            id={name}
            {...field}
            value={field.value || ""}
            className="h-8 min-h-0 py-1.5 resize-none"
            placeholder={placeholder}
          />
        )}
      />
    </div>
  );
};

export default BudgetObservationsField;
