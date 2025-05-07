
import React, { useState } from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { Trash2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAccountDialogs } from "./hooks/useAccountDialogs";

type PaymentsAccordionProps = {
  payments: any[];
  customerName: string;
  onDeletePayment?: () => void;
};

const PaymentsAccordion: React.FC<PaymentsAccordionProps> = ({
  payments,
  customerName,
  onDeletePayment
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<string | null>(null);
  const [localPayments, setLocalPayments] = useState<any[]>(payments);
  
  const { handleDeletePayment, isDeletingPayment } = useAccountDialogs({} as any, onDeletePayment || (() => {}));

  // Update local payments when payments prop changes
  React.useEffect(() => {
    setLocalPayments(payments);
  }, [payments]);

  const totalAmount = localPayments.reduce((sum, p) => sum + Number(p.valor_pago), 0);

  const handleDeleteClick = (paymentId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent accordion from toggling
    setPaymentToDelete(paymentId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!paymentToDelete) return;
    
    try {
      // Optimistically remove from local state first for immediate UI update
      setLocalPayments(prevPayments => 
        prevPayments.filter(payment => payment.id !== paymentToDelete)
      );
      
      // Close the dialog immediately to improve perceived performance
      setIsDeleteDialogOpen(false);
      
      // Then perform the actual deletion operation
      await handleDeletePayment(paymentToDelete);
    } catch (error) {
      console.error("Error deleting payment:", error);
      // If there's an error, restore the payments from props
      setLocalPayments(payments);
    } finally {
      setPaymentToDelete(null);
    }
  };

  if (localPayments.length === 0) {
    return null;
  }

  return (
    <>
      <div className="w-full border-t border-b border-gray-200">
        <div 
          className="flex justify-between items-center p-4 cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="flex items-center">
            <h3 className="text-base font-medium">Histórico de Pagamentos - {customerName}</h3>
          </div>
          <div className="flex items-center">
            <span className="text-green-600 font-medium mr-2">
              {formatCurrency(totalAmount)}
            </span>
            <ChevronDown 
              className={`h-5 w-5 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`} 
            />
          </div>
        </div>

        {isOpen && (
          <div className="border-t border-gray-200 p-4 space-y-2">
            {localPayments.map((payment) => (
              <div 
                key={payment.id} 
                className="flex justify-between items-center p-2 hover:bg-muted/50 rounded-md group"
              >
                <div className="text-sm">
                  {format(new Date(payment.data_pagamento), 'dd/MM/yyyy HH:mm')}
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-medium text-green-600">
                    {formatCurrency(payment.valor_pago)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => handleDeleteClick(payment.id, e)}
                    className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    disabled={isDeletingPayment}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                    <span className="sr-only">Excluir</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este pagamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingPayment}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeletingPayment}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeletingPayment ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PaymentsAccordion;
