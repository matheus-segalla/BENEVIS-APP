import React, { useCallback } from "react";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "./useOrderFormLogic";
type OrderFormFieldsProps = {
  form: UseFormReturn<OrderFormInputs>;
  discount: number;
  onDiscountChange: (value: number) => void;
  onFormChange: () => void;
};
const OrderFormFields: React.FC<OrderFormFieldsProps> = ({
  form,
  discount,
  onDiscountChange,
  onFormChange
}) => {
  // Handle numeric input validation
  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === '-' || event.key === '+') {
      event.preventDefault();
    }
  }, []);
  return;
};
export default OrderFormFields;