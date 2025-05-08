
import React from "react";
import { cn } from "@/lib/utils";
import { AnimatedContainer } from "@/components/ui/animated-container";
import AccountItemsTable from "../AccountItemsTable";
import AccountActions from "../sections/AccountActions";
import PaymentsAccordion from "../PaymentsAccordion";
import AddAccountProductForm from "../AddAccountProductForm";

type OverviewTabProps = {
  account: any;
  items: any[];
  payments: any[];
  customerName: string;
  onPaymentSuccess: () => void;
  onOpenPaymentHistory: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
  onDeletePayment: (paymentId: string) => void;
};

const OverviewTab: React.FC<OverviewTabProps> = ({
  account,
  items,
  payments,
  customerName,
  onPaymentSuccess,
  onOpenPaymentHistory,
  onOpenClearAccount,
  canClearAccount,
  onDeletePayment
}) => {
  return (
    <div className="space-y-8">
      {/* Quick Actions Row */}
      <div className="flex justify-end gap-2">
        <AccountActions
          account={account}
          onPaymentSuccess={onPaymentSuccess}
          onOpenClearAccount={onOpenClearAccount}
          canClearAccount={canClearAccount}
          compact={true}
        />
      </div>

      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column - Payment Section */}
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
        
        {/* Right Column - Products Section */}
        <AnimatedContainer delay={200} className="space-y-6">
          {/* Add Product Form */}
          <div className="bg-card rounded-lg border p-4">
            <h3 className="text-lg font-semibold mb-4">Adicionar Produtos</h3>
            <AddAccountProductForm
              account={account}
              onSuccess={onPaymentSuccess}
              compact={true}
            />
          </div>
        </AnimatedContainer>
      </div>
      
      {/* Transactions Section - Full Width */}
      <AnimatedContainer delay={300} className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Movimentações</h2>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <AccountItemsTable items={items} />
        </div>
      </AnimatedContainer>
    </div>
  );
};

export default OverviewTab;
