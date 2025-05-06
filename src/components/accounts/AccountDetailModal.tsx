
import React, { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/components/ui/sonner";
import { Trash2, Edit } from "lucide-react";
import { format } from "date-fns";
import type { AccountItem, AccountPayment } from "@/types/models";
import { supabase } from "@/integrations/supabase/client";
import AccountItemForm from "./AccountItemForm";

type Props = {
  accountId: string;
  onClose: () => void;
};

const AccountDetailModal = ({ accountId, onClose }: Props) => {
  const { accounts, customers, getAccountForCustomer, findCustomerById, addPaymentToAccount } = useData();
  const [isOpen, setIsOpen] = useState(true);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [itemToEdit, setItemToEdit] = useState<AccountItem | null>(null);

  const account = accounts.find(a => a.id === accountId);
  const customer = account ? findCustomerById(account.customerId) : null;

  const totalItems = account?.items.reduce(
    (sum, item) => item.type === 'debit' ? sum + item.amount : sum,
    0
  ) || 0;
  
  const totalPayments = account?.payments.reduce(
    (sum, payment) => sum + payment.amount,
    0
  ) || 0;

  const currentBalance = totalItems - totalPayments;
  
  const handleClose = () => {
    setIsOpen(false);
    onClose();
  };

  const handlePayment = () => {
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Por favor, informe um valor válido");
      return;
    }

    if (!account) return;

    addPaymentToAccount(account.customerId, amount);
    setPaymentAmount("");
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!account) return;
    
    try {
      const { error } = await supabase
        .from('account_items')
        .delete()
        .eq('id', itemId);
      
      if (error) throw error;
      
      toast.success("Item removido com sucesso");
      // Refresh data will be handled by context after API call
      setItemToDelete(null);
    } catch (error) {
      console.error("Erro ao remover item:", error);
      toast.error("Erro ao remover item");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes da Conta</DialogTitle>
        </DialogHeader>

        {account && customer ? (
          <div className="space-y-6">
            {/* Customer information */}
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-lg font-bold">{customer.name}</h3>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-sm text-gray-500">Telefone</p>
                  <p>{customer.phone || "Não informado"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Endereço</p>
                  <p>{customer.address || "Não informado"}</p>
                </div>
              </div>
            </div>

            {/* Account summary */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-sm text-gray-500">Total de Itens</p>
                <p className="text-xl font-bold">{formatCurrency(totalItems)}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-sm text-gray-500">Total Pago</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(totalPayments)}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-sm text-gray-500">Saldo Atual</p>
                <p className="text-xl font-bold text-red-600">{formatCurrency(currentBalance)}</p>
              </div>
            </div>

            {/* Add payment section */}
            <div className="p-4 border rounded-md">
              <h4 className="font-medium mb-2">Realizar Pagamento</h4>
              <div className="flex space-x-2">
                <div className="flex-1">
                  <Label htmlFor="payment-amount">Valor do Pagamento</Label>
                  <Input
                    id="payment-amount"
                    placeholder="0,00"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value.replace(',', '.'))}
                    type="number"
                    min="0"
                    step="0.01"
                  />
                </div>
                <Button 
                  className="self-end"
                  onClick={handlePayment}
                  disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
                >
                  Abater valor
                </Button>
              </div>
            </div>

            {/* List of items */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium">Itens da Conta</h4>
                <Button onClick={() => setIsAddingItem(true)}>+ Adicionar Item</Button>
              </div>
              
              <div className="border rounded-md overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 text-left">Data</th>
                      <th className="px-4 py-2 text-left">Descrição</th>
                      <th className="px-4 py-2 text-left">Quem Retirou</th>
                      <th className="px-4 py-2 text-right">Valor</th>
                      <th className="px-4 py-2 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {account.items.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-4 text-center text-gray-500">
                          Nenhum item adicionado à conta
                        </td>
                      </tr>
                    ) : (
                      account.items.map((item) => (
                        <tr key={item.id} className="border-t">
                          <td className="px-4 py-2">
                            {item.date instanceof Date 
                              ? format(item.date, 'dd/MM/yyyy') 
                              : format(new Date(item.date), 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-2">{item.description}</td>
                          <td className="px-4 py-2">{item.retirada_por || "-"}</td>
                          <td className="px-4 py-2 text-right">
                            <span className={item.type === 'debit' ? 'text-red-600' : 'text-green-600'}>
                              {item.type === 'debit' ? '-' : '+'} {formatCurrency(item.amount)}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-center">
                            {item.type === 'debit' && (
                              <div className="flex justify-center space-x-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setItemToEdit(item)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="text-red-600"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Remover Item</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Tem certeza que deseja remover este item da conta?
                                        Esta ação não pode ser desfeita.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteItem(item.id)}>
                                        Remover
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Payment history */}
            <div>
              <h4 className="font-medium mb-2">Histórico de Pagamentos</h4>
              <div className="border rounded-md overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 text-left">Data</th>
                      <th className="px-4 py-2 text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {account.payments.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="px-4 py-4 text-center text-gray-500">
                          Nenhum pagamento registrado
                        </td>
                      </tr>
                    ) : (
                      account.payments.map((payment) => (
                        <tr key={payment.id} className="border-t">
                          <td className="px-4 py-2">
                            {payment.date instanceof Date
                              ? format(payment.date, 'dd/MM/yyyy')
                              : format(new Date(payment.date), 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-2 text-right text-green-600">
                            {formatCurrency(payment.amount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            Conta não encontrada ou dados indisponíveis
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Form to add/edit account items */}
      {account && (
        <AccountItemForm
          isOpen={isAddingItem || !!itemToEdit}
          onClose={() => {
            setIsAddingItem(false);
            setItemToEdit(null);
          }}
          accountId={account.id}
          itemToEdit={itemToEdit}
        />
      )}
    </Dialog>
  );
};

export default AccountDetailModal;
