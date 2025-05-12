
import { useState } from "react";

export type CustomerConflict = {
  existing: { id: string; name: string; phone: string; address: string };
  new: { name: string; phone: string; address: string };
} | null;

export const useCustomerConflictState = () => {
  const [customerConflict, setCustomerConflict] = useState<CustomerConflict>(null);
  const [pendingSubmission, setPendingSubmission] = useState<{
    formValues: any;
    items: any[];
    total: number;
    existingOrder?: any;
    isManualClient: boolean;
    onCustomerCreated?: () => void;
  } | null>(null);

  const clearCustomerConflict = () => {
    setCustomerConflict(null);
    setPendingSubmission(null);
  };

  return {
    customerConflict,
    setCustomerConflict,
    pendingSubmission,
    setPendingSubmission,
    clearCustomerConflict
  };
};
