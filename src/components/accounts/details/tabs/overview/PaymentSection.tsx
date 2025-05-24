import React from "react";
import { AnimatedContainer } from "@/components/ui/animated-container";

type PaymentSectionProps = {
  payments: any[];
  customerName: string;
  onDeletePayment: (paymentId: string) => void;
};

const PaymentSection: React.FC<PaymentSectionProps> = ({
  payments,
  customerName,
  onDeletePayment
}) => {
  // This component is no longer needed since payments are handled via modals
  // Keeping it empty for backward compatibility
  return null;
};

export default PaymentSection;
