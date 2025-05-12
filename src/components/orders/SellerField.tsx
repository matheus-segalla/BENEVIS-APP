
import React from "react";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { OrderFormSchema } from "@/hooks/orders/useOrderForm";

interface SellerFieldProps {
  form: UseFormReturn<OrderFormSchema>;
  onFormChange: () => void;
}

const SellerField: React.FC<SellerFieldProps> = ({
  form,
  onFormChange
}) => {
  return (
    <FormField
      control={form.control}
      name="seller"
      render={({ field }) => (
        <FormItem className="mt-3">
          <FormLabel className="flex items-center gap-1 text-blue-700">
            <Users className="h-4 w-4" />
            <span>Vendedor</span>
          </FormLabel>
          <FormControl>
            <Select 
              value={field.value || "none"} 
              onValueChange={(value) => {
                field.onChange(value);
                onFormChange();
              }}
            >
              <SelectTrigger className="w-full border-2 border-blue-100 focus-visible:ring-blue-500">
                <SelectValue placeholder="Selecionar vendedor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem vendedor</SelectItem>
                <SelectItem value="matheus">Matheus</SelectItem>
                <SelectItem value="marcos">Marcos</SelectItem>
                <SelectItem value="vinicius">Vinicius</SelectItem>
                <SelectItem value="alexandre">Alexandre</SelectItem>
              </SelectContent>
            </Select>
          </FormControl>
        </FormItem>
      )}
    />
  );
};

export default SellerField;
