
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
  return (
    <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      {/* Empty container - Date selection has been removed */}
    </div>
  );
};

export default OrderFormFields;
