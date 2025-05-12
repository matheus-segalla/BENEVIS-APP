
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
  isManualClient?: boolean;
  isReceipt?: boolean;
};

export default function CustomerSection({ 
  form, 
  customers,
  onFormChange,
  onManualChange,
  isManualClient = false,
  isReceipt = false
}: CustomerSectionProps) {
  // Added the className prop to reduce vertical padding
  return (
    <OrderHeader
      form={form}
      customers={customers}
      onManualChange={onManualChange}
      onFieldChange={onFormChange}
      className="space-y-1" // Added this to reduce the vertical spacing
      isManualClient={isManualClient}
      isReceipt={isReceipt}
    />
  );
}
