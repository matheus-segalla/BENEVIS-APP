
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AccountPaymentForm from "../AccountPaymentForm";

type PaymentFormModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  account: any;
  customerName: string;
  onPaymentSuccess: () => void;
};

const PaymentFormModal: React.FC<PaymentFormModalProps> = ({
  isOpen,
  onOpenChange,
  account,
  customerName,
  onPaymentSuccess,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Pagamento</DialogTitle>
          <DialogDescription>
            Registre um novo pagamento para {customerName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="mt-4">
          <AccountPaymentForm
            account={account}
            onPaymentSuccess={() => {
              onPaymentSuccess();
              onOpenChange(false);
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentFormModal;
