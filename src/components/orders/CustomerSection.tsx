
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
  onCustomerCreated?: (customerId: string) => void;
};

export default function CustomerSection({ 
  form, 
  customers,
  onFormChange,
  onManualChange,
  isManualClient = false,
  onCustomerCreated
}: CustomerSectionProps) {
  
  const handleCustomerCreated = (customerId: string) => {
    // Find the newly created customer
    const newCustomer = customers.find(c => c.id === customerId);
    if (newCustomer) {
      // Clear any previous validation errors
      form.clearErrors("customer_id");
      form.clearErrors("customer_name");
      form.clearErrors("customer_phone");
      form.clearErrors("customer_address");
      
      // Set the customer data in the form
      form.setValue("customer_id", newCustomer.id);
      form.setValue("customer_name", newCustomer.name);
      form.setValue("customer_phone", newCustomer.phone || "");
      form.setValue("customer_address", newCustomer.address || "");
      
      // Trigger form change
      onFormChange();
      
      // Call the parent callback if provided
      if (onCustomerCreated) {
        onCustomerCreated(customerId);
      }
    }
  };

  return (
    <OrderHeader
      form={form}
      customers={customers}
      onManualChange={onManualChange}
      onFieldChange={onFormChange}
      className="space-y-3"
      isManualClient={isManualClient}
      onCustomerCreated={handleCustomerCreated}
    />
  );
}
