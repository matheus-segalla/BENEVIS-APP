
import React, { useState } from "react";
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/format";
import type { Database } from "@/integrations/supabase/types";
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

type AccountPaymentRow = Database["public"]["Functions"]["get_account_payments"]["Returns"][number];

type PaymentsTableProps = {
  payments: AccountPaymentRow[];
  customerName?: string; // Make this optional since not all components may pass it
  onPaymentRemoved?: () => void;
  onDeletePayment?: (paymentId: string) => void; // Make this optional
};

const PaymentsTable: React.FC<PaymentsTableProps> = ({ 
  payments, 
  onPaymentRemoved,
  onDeletePayment 
}) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<AccountPaymentRow | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);

  if (payments.length === 0) {
    return <p className="text-muted-foreground">Nenhum pagamento registrado</p>;
  }

  const handleRemoveClick = (payment: AccountPaymentRow) => {
    setSelectedPayment(payment);
    setIsConfirmOpen(true);
  };

  const handleRemoveConfirm = async () => {
    if (!selectedPayment) return;
    
    setIsRemoving(true);
    try {
      // If onDeletePayment prop is passed, use that instead
      if (onDeletePayment) {
        onDeletePayment(selectedPayment.id);
        setIsConfirmOpen(false);
        setIsRemoving(false);
        return;
      }
      
      const { error } = await supabase.rpc(
        'remove_account_payment', 
        { payment_id_param: selectedPayment.id }
      );

      if (error) {
        console.error("Erro ao remover pagamento:", error);
        toast.error("Erro ao remover pagamento");
        return;
      }
      
      toast.success("Pagamento removido com sucesso");
      if (onPaymentRemoved) {
        // This will trigger both local and parent state updates
        onPaymentRemoved();
      }
    } catch (error) {
      console.error("Erro inesperado:", error);
      toast.error("Erro ao remover pagamento");
    } finally {
      setIsRemoving(false);
      setIsConfirmOpen(false);
    }
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead className="w-[80px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>{format(new Date(payment.data_pagamento), 'dd/MM/yyyy HH:mm')}</TableCell>
                <TableCell className="font-medium text-green-600">{formatCurrency(payment.valor_pago)}</TableCell>
                <TableCell>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleRemoveClick(payment)}
                    title="Remover pagamento"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover pagamento</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este pagamento de {selectedPayment && formatCurrency(selectedPayment.valor_pago)}? 
              Esta ação adicionará o valor de volta ao saldo devedor da conta.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRemoving}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={isRemoving}
            >
              {isRemoving ? "Removendo..." : "Remover"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PaymentsTable;
