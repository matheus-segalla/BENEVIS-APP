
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
    <AnimatedContainer delay={100} className="space-y-4">
      <div className="bg-card rounded-lg border p-4">
        <h3 className="text-lg font-semibold mb-4">Pagamentos</h3>
        
        {/* Layout horizontal: formulário à esquerda, pagamentos à direita */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Formulário de pagamento - 2/3 da largura */}
          <div className="md:col-span-2">
            <h4 className="text-md font-medium mb-3 text-muted-foreground">Registrar Pagamento</h4>
            <AccountActions
              account={account}
              onPaymentSuccess={onPaymentSuccess}
              onOpenClearAccount={onOpenClearAccount}
              canClearAccount={canClearAccount}
              compact={false}
              hideQuitar={true}
            />
          </div>
          
          {/* Pagamentos recentes - 1/3 da largura, mais discreto */}
          <div className="md:col-span-1">
            {payments && payments.length > 0 ? (
              <div>
                <h4 className="text-md font-medium mb-3 text-muted-foreground">Recentes</h4>
                <div className="text-sm">
                  <PaymentsAccordion
                    payments={payments.slice(0, 3)} // Mostrar apenas os 3 mais recentes
                    customerName={customerName}
                    onDeletePayment={onDeletePayment}
                    showViewAll={payments.length > 3}
                    onViewAll={onOpenPaymentHistory}
                  />
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">Nenhum pagamento registrado</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AnimatedContainer>
  );
};

export default PaymentSection;
