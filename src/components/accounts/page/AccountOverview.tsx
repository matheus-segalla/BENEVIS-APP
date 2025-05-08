
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { Eye, Trash2 } from "lucide-react";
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
import { format, formatDistance, isAfter, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";

type AccountOverviewProps = {
  accounts: any[];
  loading: boolean;
  onSelectAccount: (customerId: string) => void;
  onDeleteAccount?: (accountId: string) => void;
};

const AccountOverview = ({ 
  accounts, 
  loading, 
  onSelectAccount,
  onDeleteAccount 
}: AccountOverviewProps) => {
  const accountsWithCustomers = accounts.filter(account => account.customer);
  const [accountToDelete, setAccountToDelete] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleDeleteClick = (accountId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setAccountToDelete(accountId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (accountToDelete && onDeleteAccount) {
      onDeleteAccount(accountToDelete);
    }
    setIsDeleteDialogOpen(false);
  };

  const formatPaymentDate = (date: Date | null) => {
    if (!date) return "Sem pagamentos";
    
    return format(date, "dd/MM/yyyy", { locale: ptBR });
  };

  const getPaymentStatus = (date: Date | null, balance: number) => {
    if (balance <= 0) return "paid";
    if (!date) return "never";
    
    const thirtyDaysAgo = subDays(new Date(), 30);
    return isAfter(date, thirtyDaysAgo) ? "recent" : "late";
  };

  const getRelativePaymentDate = (date: Date | null) => {
    if (!date) return "";
    
    return formatDistance(date, new Date(), { 
      addSuffix: true,
      locale: ptBR
    });
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Contas em Aberto</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="py-4 text-center text-muted-foreground">Carregando contas...</div>
        ) : (
          <div className="rounded-xl border-2 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted">
                  <TableHead className="font-semibold text-black">Cliente</TableHead>
                  <TableHead className="font-semibold text-black">Saldo</TableHead>
                  <TableHead className="font-semibold text-black">Status</TableHead>
                  <TableHead className="font-semibold text-black">Último Pagamento</TableHead>
                  <TableHead className="text-right font-semibold text-black">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accountsWithCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Nenhuma conta encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  accountsWithCustomers.map((account) => {
                    const paymentStatus = getPaymentStatus(account.lastPaymentDate, account.balance);
                    
                    return (
                      <TableRow key={account.id} className="hover:bg-muted/50 group">
                        <TableCell className="font-medium">{account.customer?.name || "Cliente não encontrado"}</TableCell>
                        <TableCell className={account.balance > 0 ? "text-red-600 font-semibold" : "text-green-600 font-semibold"}>
                          {formatCurrency(account.balance)}
                        </TableCell>
                        <TableCell>
                          {account.balance > 0 ? (
                            <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                              Em aberto
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                              Pago
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className={`${paymentStatus === "late" && account.balance > 0 ? "text-red-600" : ""}`}>
                              {formatPaymentDate(account.lastPaymentDate)}
                            </span>
                            
                            {account.lastPaymentDate && (
                              <span className="text-xs text-muted-foreground">
                                {getRelativePaymentDate(account.lastPaymentDate)}
                              </span>
                            )}
                            
                            {paymentStatus === "late" && account.balance > 0 && (
                              <Badge variant="destructive" className="mt-1 w-fit">Atrasado</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="outline"
                              size="sm"
                              onClick={() => onSelectAccount(account.customer_id)}
                            >
                              <Eye size={14} className="mr-1" />
                              Detalhes
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={(e) => handleDeleteClick(account.id, e)}
                            >
                              <Trash2 size={14} className="mr-1" />
                              Excluir
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Você realmente deseja excluir esta conta? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default AccountOverview;
