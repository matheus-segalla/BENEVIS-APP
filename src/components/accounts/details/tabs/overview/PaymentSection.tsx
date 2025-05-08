
import React from "react";
import { AnimatedContainer } from "@/components/ui/animated-container";
import PaymentsAccordion from "../../PaymentsAccordion";
import AccountActions from "../../sections/AccountActions";

type PaymentSectionProps = {
  account: any;
  payments: any[];
  customerName: string;
  onPaymentSuccess: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
  onOpenPaymentHistory: () => void;
  onDeletePayment: (paymentId: string) => void;
};

const PaymentSection: React.FC<PaymentSectionProps> = ({
  account,
  payments,
  customerName,
  onPaymentSuccess,
  onOpenClearAccount,
  canClearAccount,
  onOpenPaymentHistory,
  onDeletePayment
}) => {
  return (
    <AnimatedContainer delay={100} className="space-y-6">
      {/* Payment Form */}
      <div className="bg-card rounded-lg border p-4">
        <h3 className="text-lg font-semibold mb-4">Registrar Pagamento</h3>
        <AccountActions
          account={account}
          onPaymentSuccess={onPaymentSuccess}
          onOpenClearAccount={onOpenClearAccount}
          canClearAccount={canClearAccount}
          compact={false}
          hideQuitar={true}
        />
      </div>
      
      {/* Payment History Section */}
      {payments && payments.length > 0 ? (
        <div className="bg-card rounded-lg border p-4">
          <h3 className="text-lg font-semibold mb-4">Pagamentos Recentes</h3>
          <PaymentsAccordion
            payments={payments.slice(0, 5)} // Show only the most recent payments
            customerName={customerName}
            onDeletePayment={onDeletePayment}
            showViewAll={payments.length > 5}
            onViewAll={onOpenPaymentHistory}
          />
        </div>
      ) : (
        <div className="bg-muted/30 rounded-lg border p-4 text-center">
          <p className="text-muted-foreground">Nenhum pagamento registrado</p>
        </div>
      )}
    </AnimatedContainer>
  );
};

export default PaymentSection;
