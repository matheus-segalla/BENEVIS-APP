
import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import DeleteHistoryDialog from "./dialogs/DeleteHistoryDialog";

type AccountHistoryProps = {
  customerId: string;
};

const AccountHistoryTab: React.FC<AccountHistoryProps> = ({ customerId }) => {
  const [historyRecords, setHistoryRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchAccountHistory();
  }, [customerId]);

  const fetchAccountHistory = async () => {
    setLoading(true);
    try {
      // Using 'as any' to bypass TypeScript checking until types are updated
      const { data, error } = await (supabase as any)
        .from("account_history")
        .select("*")
        .eq("customer_id", customerId)
        .order("cleared_at", { ascending: false });

      if (error) {
        console.error("Error fetching account history:", error);
        return;
      }

      setHistoryRecords(data || []);
    } catch (err) {
      console.error("Unexpected error fetching account history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (historyId: string) => {
    setSelectedHistoryId(historyId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedHistoryId) return;
    
    setIsDeleting(true);
    try {
      const { error } = await (supabase as any)
        .from("account_history")
        .delete()
        .eq("id", selectedHistoryId);

      if (error) {
        console.error("Error deleting history record:", error);
        toast.error("Erro ao excluir registro do histórico");
        return;
      }

      toast.success("Registro excluído com sucesso");
      fetchAccountHistory(); // Refresh the list
      setIsDeleteDialogOpen(false);
    } catch (err) {
      console.error("Unexpected error deleting history:", err);
      toast.error("Erro inesperado ao excluir registro");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <div className="py-4">Carregando histórico...</div>;
  }

  if (historyRecords.length === 0) {
    return (
      <div className="text-muted-foreground py-4">
        Nenhum registro de quitação encontrado para este cliente.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Histórico de Quitações</h2>
      
      {historyRecords.map((record) => (
        <Card key={record.id} className="mb-6">
          <CardHeader className="bg-muted/30">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">
                Quitação em {format(new Date(record.cleared_at), "dd/MM/yyyy HH:mm")}
              </CardTitle>
              <div className="flex items-center gap-4">
                <div className="text-md font-semibold">
                  Valor quitado: <span className="text-red-600">{formatCurrency(record.balance_before)}</span>
                </div>
                <Button 
                  variant="outline" 
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleDeleteClick(record.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Produtos/Serviços</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Preço</TableHead>
                      <TableHead>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {record.items.filter((item: any) => item.type === 'debit').map((item: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{item.description}</TableCell>
                        <TableCell>{item.quantity || "-"}</TableCell>
                        <TableCell>{item.unit_price ? formatCurrency(item.unit_price) : "-"}</TableCell>
                        <TableCell className="font-medium text-red-600">
                          {formatCurrency(item.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">Pagamentos Realizados</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {record.payments.map((payment: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          {payment.data_pagamento 
                            ? format(new Date(payment.data_pagamento), "dd/MM/yyyy") 
                            : format(new Date(payment.date), "dd/MM/yyyy")}
                        </TableCell>
                        <TableCell className="font-medium text-green-600">
                          {formatCurrency(payment.valor_pago || payment.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              <div className="text-right font-bold text-lg">
                Total Pago: {formatCurrency(record.total_paid)} (Total: {formatCurrency(record.total_paid + record.balance_before)})
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <DeleteHistoryDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirmDelete={handleConfirmDelete}
        isSubmitting={isDeleting}
      />
    </div>
  );
};

export default AccountHistoryTab;
