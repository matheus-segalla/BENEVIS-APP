
import React, { useState } from "react";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import type { AccountItem } from "@/types/models";
import AccountCustomerInfo from "./AccountCustomerInfo";
import AccountSummary from "./AccountSummary";
import AccountPaymentForm from "./AccountPaymentForm";
import AccountItemsList from "./AccountItemsList";
import PaymentHistoryTable from "./PaymentHistoryTable";
import AccountItemForm from "./AccountItemForm";

type Props = {
  accountId: string;
  onClose: () => void;
};

const AccountDetailModal = ({ accountId, onClose }: Props) => {
  const { accounts, customers, getAccountForCustomer, findCustomerById, addPaymentToAccount, loadAccounts } = useData();
  const [isOpen, setIsOpen] = useState(true);
  const [isAddingItem, setIsAddingItem] = useState(false);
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

  const handlePayment = (amount: number) => {
    if (!account) return;
    addPaymentToAccount(account.customerId, amount);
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
      loadAccounts();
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
            <AccountCustomerInfo customer={customer} />
            <AccountSummary 
              totalItems={totalItems} 
              totalPayments={totalPayments} 
              currentBalance={currentBalance} 
            />
            <AccountPaymentForm onMakePayment={handlePayment} />
            <AccountItemsList 
              items={account.items}
              onAddItem={() => setIsAddingItem(true)}
              onEditItem={(item) => setItemToEdit(item)}
              onDeleteItem={handleDeleteItem}
            />
            <PaymentHistoryTable payments={account.payments} />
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
            loadAccounts();
          }}
          accountId={account.id}
          itemToEdit={itemToEdit}
        />
      )}
    </Dialog>
  );
};

export default AccountDetailModal;
