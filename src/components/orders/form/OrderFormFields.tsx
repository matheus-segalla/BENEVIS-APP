import React from "react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "./useOrderFormLogic";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

type OrderFormFieldsProps = {
  form: UseFormReturn<OrderFormInputs>;
  onFormChange: () => void;
};

const OrderFormFields: React.FC<OrderFormFieldsProps> = ({
  form,
  onFormChange
}) => {
  return (
    <Card className="p-4 shadow-md border-purple-100 hover:shadow-lg transition-shadow">
      <div className="grid grid-cols-1 gap-4">
        {/* The date field has been removed */}
      </div>
    </Card>
  );
};

export default OrderFormFields;
