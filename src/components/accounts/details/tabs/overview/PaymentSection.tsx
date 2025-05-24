
import React, { useState } from "react";
import { AnimatedContainer } from "@/components/ui/animated-container";
import RecentPaymentsCard from "../../RecentPaymentsCard";
import PaymentHistoryModal from "../../dialogs/PaymentHistoryModal";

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
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  return (
    <AnimatedContainer delay={100} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Payments Card */}
        <div className="md:col-span-1">
          <RecentPaymentsCard
            payments={payments}
            onViewAll={() => setIsHistoryModalOpen(true)}
          />
        </div>
      </div>

      {/* Payment History Modal */}
      <PaymentHistoryModal
        isOpen={isHistoryModalOpen}
        onOpenChange={setIsHistoryModalOpen}
        payments={payments}
        customerName={customerName}
        onDeletePayment={onDeletePayment}
      />
    </AnimatedContainer>
  );
};

export default PaymentSection;
