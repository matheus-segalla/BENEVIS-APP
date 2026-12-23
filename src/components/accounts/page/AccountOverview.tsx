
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
import AccountsTableEmpty from "./AccountsTableEmpty";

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

  return (
    <Card className="shadow-sm border-accounts-100">
      <CardHeader className="p-4 sm:p-6 pb-3">
        <CardTitle className="text-lg sm:text-xl text-accounts-900">Contas em Aberto</CardTitle>
      </CardHeader>
      <CardContent className="p-3 sm:p-6 pt-0">
        {loading ? (
          <div className="space-y-3 py-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-16 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5">
              {accountsWithCustomers.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Nenhuma conta cadastrada.
                </div>
              ) : (
                accountsWithCustomers.map((account) => (
                  <div
                    key={account.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectAccount(account.customer_id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectAccount(account.customer_id);
                      }
                    }}
                    className="rounded-xl border border-accounts-100 bg-white p-3.5 shadow-xs active:scale-[0.99] transition-transform cursor-pointer space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-[15px] text-gray-900 truncate">
                        {account.customer?.name || "Cliente não encontrado"}
                      </span>
                      {account.balance > 0 ? (
                        <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-red-100 text-red-800 whitespace-nowrap shrink-0">
                          Em aberto
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-green-100 text-green-800 whitespace-nowrap shrink-0">
                          Pago
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <div>
                        <span className="text-[11px] text-muted-foreground block">Saldo</span>
                        <span
                          className={`text-base font-bold tabular-nums ${
                            account.balance > 0 ? "text-red-600" : "text-green-600"
                          }`}
                        >
                          {formatCurrency(account.balance)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectAccount(account.customer_id);
                          }}
                          className="h-10 px-3"
                        >
                          <Eye size={15} className="mr-1.5" />
                          Abrir
                        </Button>
                        {onDeleteAccount && (
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label="Excluir conta"
                            onClick={(e) => handleDeleteClick(account.id, e)}
                            className="h-10 w-10 border-red-200 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block rounded-xl border border-accounts-100 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-accounts-50/70">
                    <TableHead className="font-semibold text-accounts-900">Cliente</TableHead>
                    <TableHead className="font-semibold text-accounts-900">Saldo</TableHead>
                    <TableHead className="font-semibold text-accounts-900">Status</TableHead>
                    <TableHead className="text-right font-semibold text-accounts-900">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accountsWithCustomers.length === 0 ? (
                    <AccountsTableEmpty />
                  ) : (
                    accountsWithCustomers.map((account) => (
                      <TableRow key={account.id} className="hover:bg-muted/50 group">
                        <TableCell className="font-medium">{account.customer?.name || "Cliente não encontrado"}</TableCell>
                        <TableCell className={`tabular-nums font-semibold ${account.balance > 0 ? "text-red-600" : "text-green-600"}`}>
                          {formatCurrency(account.balance)}
                        </TableCell>
                        <TableCell>
                          {account.balance > 0 ? (
                            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 whitespace-nowrap">
                              Em aberto
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 whitespace-nowrap">
                              Pago
                            </span>
                          )}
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
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </>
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
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default AccountOverview;
