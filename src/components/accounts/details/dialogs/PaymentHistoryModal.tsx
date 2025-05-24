
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import PaymentsTable from "../PaymentsTable";

type PaymentHistoryModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  payments: any[];
  customerName: string;
  onDeletePayment: (paymentId: string) => void;
};

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
  isOpen,
  onOpenChange,
  payments,
  customerName,
  onDeletePayment,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Histórico de Pagamentos</DialogTitle>
          <DialogDescription>
            Visualize todos os pagamentos registrados para {customerName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="mt-4">
          <PaymentsTable
            payments={payments}
            customerName={customerName}
            onDeletePayment={onDeletePayment}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentHistoryModal;
