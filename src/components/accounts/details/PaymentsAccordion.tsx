
import React, { useState } from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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

type PaymentsAccordionProps = {
  payments: any[];
  customerName: string;
  onDeletePayment?: (paymentId: string) => Promise<void>;
};

const PaymentsAccordion: React.FC<PaymentsAccordionProps> = ({
  payments,
  customerName,
  onDeletePayment
}) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [localPayments, setLocalPayments] = useState<any[]>(payments);

  // Update local payments when payments prop changes
  React.useEffect(() => {
    setLocalPayments(payments);
  }, [payments]);

  const handleDeleteClick = (paymentId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent accordion from toggling
    setPaymentToDelete(paymentId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!paymentToDelete || !onDeletePayment) return;
    
    setIsDeleting(true);
    
    try {
      // Optimistically remove from local state first for immediate UI update
      setLocalPayments(prevPayments => 
        prevPayments.filter(payment => payment.id !== paymentToDelete)
      );
      
      // Close the dialog immediately to improve perceived performance
      setIsDeleteDialogOpen(false);
      
      // Then perform the actual deletion operation
      await onDeletePayment(paymentToDelete);
    } catch (error) {
      console.error("Error deleting payment:", error);
      // If there's an error, restore the payments from props
      setLocalPayments(payments);
    } finally {
      setIsDeleting(false);
      setPaymentToDelete(null);
    }
  };

  if (localPayments.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-4">
        Nenhum pagamento registrado para este cliente.
      </p>
    );
  }

  return (
    <>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="payments">
          <AccordionTrigger className="py-4 px-4 bg-muted/30 rounded-t-md">
            <div className="flex justify-between w-full">
              <span>Histórico de Pagamentos - {customerName}</span>
              <span className="text-green-600 font-medium mr-8">
                {formatCurrency(
                  localPayments.reduce((sum, p) => sum + Number(p.valor_pago), 0)
                )}
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="border border-t-0 rounded-b-md p-4">
            <div className="space-y-2">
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
                    {onDeletePayment && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleDeleteClick(payment.id, e)}
                        className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        disabled={isDeleting}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                        <span className="sr-only">Excluir</span>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este pagamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PaymentsAccordion;
