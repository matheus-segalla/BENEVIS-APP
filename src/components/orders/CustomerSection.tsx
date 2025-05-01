
import React, { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { supabase } from "@/integrations/supabase/client";
import { Customer } from "@/types/models";
import OrderHeader from "./OrderHeader";

type CustomerSectionProps = {
  form: UseFormReturn<any>;
  customers: Customer[];
  onFormChange: () => void;
  onManualChange: (isManual: boolean) => void;
};

export default function CustomerSection({ 
  form, 
  customers,
  onFormChange,
  onManualChange
}: CustomerSectionProps) {
  const [isManualClient, setIsManualClient] = useState(false);

  const handleManualChange = (manual: boolean) => {
    setIsManualClient(manual);
    onManualChange(manual);
  };

  // Added the className prop to reduce vertical padding
  return (
    <OrderHeader
      form={form}
      customers={customers}
      onManualChange={handleManualChange}
      onFieldChange={onFormChange}
      className="space-y-1" // Added this to reduce the vertical spacing
    />
  );
}
