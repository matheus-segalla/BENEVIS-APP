
import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { 
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Trash2, X } from "lucide-react";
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

type PaymentHistoryDrawerProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  payments: any[];
  customerName: string;
  onDeletePayment?: (paymentId: string) => Promise<void>;
};

const PaymentHistoryDrawer = ({ 
  isOpen, 
  onOpenChange, 
  payments,
  customerName,
  onDeletePayment
}: PaymentHistoryDrawerProps) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [localPayments, setLocalPayments] = useState<any[]>([]);

  // Update local payments when payments prop changes
  useEffect(() => {
    setLocalPayments(payments);
  }, [payments]);

  const handleDeleteClick = (paymentId: string) => {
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

  // Render the table content
  const renderTableContent = () => {
    if (localPayments.length === 0) {
      return (
        <p className="text-muted-foreground text-center py-8">
          Nenhum pagamento registrado para este cliente.
        </p>
      );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Valor</TableHead>
            <TableHead className="w-16">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {localPayments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>{format(new Date(payment.data_pagamento), 'dd/MM/yyyy HH:mm')}</TableCell>
              <TableCell className="font-medium text-green-600">
                {formatCurrency(payment.valor_pago)}
              </TableCell>
              <TableCell>
                {onDeletePayment && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteClick(payment.id)}
                    className="h-8 w-8 p-0"
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                    <span className="sr-only">Excluir</span>
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <>
      <Drawer open={isOpen} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="border-b">
            <div className="flex items-center justify-between">
              <DrawerTitle className="text-xl">
                Histórico de Pagamentos - {customerName}
              </DrawerTitle>
              <DrawerClose>
                <Button variant="ghost" size="icon">
                  <X className="h-4 w-4" />
                </Button>
              </DrawerClose>
            </div>
          </DrawerHeader>
          <div className="p-4 overflow-y-auto max-h-[calc(85vh-80px)]">
            {renderTableContent()}
          </div>
        </DrawerContent>
      </Drawer>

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

export default PaymentHistoryDrawer;
