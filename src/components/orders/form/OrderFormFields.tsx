import React from "react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "./useOrderFormLogic";
type OrderFormFieldsProps = {
  form: UseFormReturn<OrderFormInputs>;
  onFormChange: () => void;
};
const OrderFormFields: React.FC<OrderFormFieldsProps> = ({
  form,
  onFormChange
}) => {
  return;
};
export default OrderFormFields;