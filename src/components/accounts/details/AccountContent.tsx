
import React, { useState, useRef } from "react";
import { formatCurrency } from "@/lib/format";
import AccountPaymentForm from "./AccountPaymentForm";
import AccountItemsTable from "./AccountItemsTable";
import { Customer } from "@/types/models";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AddAccountProductForm from "./AddAccountProductForm";
import ManageAccountItems from "./ManageAccountItems";
import { useData } from "@/context/DataContext";
import AccountPrintButton from "./AccountPrintButton";
import PrintableAccountContent from "./print/PrintableAccountContent";
import { handleAccountPrint } from "./print/handleAccountPrint";
import { Button } from "@/components/ui/button";
import ClearAccountDialog from "./dialogs/ClearAccountDialog";
import AccountHistoryTab from "./AccountHistoryTab";
import { useClearAccount } from "./useClearAccount";
import PaymentHistoryDialog from "./dialogs/PaymentHistoryDialog";
import { History } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

type AccountContentProps = {
  account: any;
  customer: Customer;
  payments: any[];
  items: any[];
  onPaymentSuccess: () => void;
};

const AccountContent: React.FC<AccountContentProps> = ({
  account,
  customer,
  payments,
  items,
  onPaymentSuccess
}) => {
  const { products } = useData();
  const [activeTab, setActiveTab] = useState("overview");
  const printRef = useRef<HTMLDivElement>(null);
  const [isPaymentHistoryOpen, setIsPaymentHistoryOpen] = useState(false);
  
  const {
    isClearDialogOpen,
    setIsClearDialogOpen,
    isSubmitting,
    handleClearAccount,
    printRef: clearAccountPrintRef
  } = useClearAccount(account, onPaymentSuccess);
  
  const handlePrint = () => {
    handleAccountPrint(printRef);
  };

  const handleDeletePayment = async (paymentId: string) => {
    try {
      // Delete the payment from the database
      const { error } = await supabase
        .from("payments")
        .delete()
        .eq("id", paymentId);
      
      if (error) {
        console.error("Error deleting payment:", error);
        toast.error("Erro ao excluir o pagamento");
        return;
      }
      
      toast.success("Pagamento excluído com sucesso");
      onPaymentSuccess(); // Refresh the data
    } catch (err) {
      console.error("Unexpected error deleting payment:", err);
      toast.error("Erro inesperado ao excluir pagamento");
    }
  };

  // Check if the account has a positive balance and has items
  const canClearAccount = account.balance > 0 && items.length > 0;
  
  return (
    <div className="space-y-6">
      {/* Customer Header Information - Updated Layout */}
      <div className="border-b pb-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight uppercase">{customer.name}</h1>
          <div className="flex items-center gap-4">
            <AccountPrintButton onPrint={handlePrint} />
            <div className="text-2xl font-bold text-red-600">
              Saldo: {formatCurrency(account.balance)}
            </div>
          </div>
        </div>
        
        <div className="text-gray-500 mt-1">
          {customer.address && (
            <div className="flex">
              <span className="font-semibold mr-1">Endereço:</span>
              <span className="uppercase">{customer.address}</span>
            </div>
          )}
          {customer.phone && (
            <div className="flex">
              <span className="font-semibold mr-1">Telefone:</span>
              <span>{customer.phone}</span>
            </div>
          )}
        </div>
      </div>

      {/* Hidden printable content for regular printing */}
      <div className="hidden">
        <div ref={printRef}>
          <PrintableAccountContent
            account={account}
            customer={customer}
            items={items}
            payments={payments}
          />
        </div>
      </div>

      {/* Hidden printable content for account clearing */}
      <div className="hidden">
        <div ref={clearAccountPrintRef}>
          <PrintableAccountContent
            account={account}
            customer={customer}
            items={items}
            payments={payments}
          />
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid-cols-4 mb-6">
          <TabsTrigger value="overview" className="text-base px-5 py-3">Visão Geral</TabsTrigger>
          <TabsTrigger value="add-products" className="text-base px-5 py-3">Adicionar Produtos</TabsTrigger>
          <TabsTrigger value="manage-products" className="text-base px-5 py-3">Gerenciar Produtos</TabsTrigger>
          <TabsTrigger value="history" className="text-base px-5 py-3">Histórico</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-8">
          {/* Payment Form and Buttons Row */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[300px]">
                <AccountPaymentForm 
                  account={account}
                  onPaymentSuccess={onPaymentSuccess}
                />
              </div>
              
              <Button 
                variant="secondary" 
                onClick={() => setIsPaymentHistoryOpen(true)}
                className="flex items-center"
                title="Visualizar histórico de pagamentos"
              >
                <History className="mr-1 h-4 w-4" /> Histórico de Pagamentos
              </Button>
              
              <Button 
                variant="destructive" 
                onClick={() => setIsClearDialogOpen(true)}
                disabled={!canClearAccount}
                title={!canClearAccount ? "A conta deve ter saldo positivo e itens para ser quitada" : "Quitar toda a conta"}
              >
                Quitar Conta
              </Button>
            </div>
          </div>
          
          {/* Transactions Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Movimentações</h2>
            <AccountItemsTable items={items} />
          </div>
        </TabsContent>
        
        <TabsContent value="add-products">
          <div className="space-y-4">
            <AddAccountProductForm
              account={account}
              onSuccess={onPaymentSuccess}
            />
          </div>
        </TabsContent>
        
        <TabsContent value="manage-products">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Gerenciar produtos da conta</h2>
            <ManageAccountItems 
              items={items}
              account={account}
              onItemsChange={onPaymentSuccess}
              products={products}
            />
          </div>
        </TabsContent>

        <TabsContent value="history">
          <AccountHistoryTab customerId={customer.id} />
        </TabsContent>
      </Tabs>

      {/* Clear Account Confirmation Dialog */}
      <ClearAccountDialog 
        isOpen={isClearDialogOpen}
        onOpenChange={setIsClearDialogOpen}
        onConfirm={handleClearAccount}
        isSubmitting={isSubmitting}
        balance={account.balance}
      />

      {/* Payment History Dialog */}
      <PaymentHistoryDialog
        isOpen={isPaymentHistoryOpen}
        onOpenChange={setIsPaymentHistoryOpen}
        payments={payments}
        customerName={customer.name}
        onDeletePayment={handleDeletePayment}
      />
    </div>
  );
};

export default AccountContent;
