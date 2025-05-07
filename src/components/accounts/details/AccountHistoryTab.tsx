
import React from "react";
import AccountHistoryItem from "./history/AccountHistoryItem";
import EmptyHistoryState from "./history/EmptyHistoryState";
import DeleteHistoryDialog from "./dialogs/DeleteHistoryDialog";
import { useAccountHistory } from "./hooks/useAccountHistory";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger 
} from "@/components/ui/accordion";
import { formatCurrency } from "@/lib/format";

type AccountHistoryProps = {
  customerId: string;
  paymentsData?: any[]; // Optional payments data for accordion
};

const AccountHistoryTab: React.FC<AccountHistoryProps> = ({ customerId, paymentsData }) => {
  const {
    historyRecords,
    loading,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isDeleting,
    handleDeleteClick,
    handleConfirmDelete
  } = useAccountHistory(customerId);

  // Render payment history accordion if paymentsData is provided
  const renderPaymentsAccordion = () => {
    if (!paymentsData || paymentsData.length === 0) return null;
    
    return (
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Histórico de Pagamentos</h2>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="payments">
            <AccordionTrigger className="py-4 px-4 bg-muted/30 rounded-t-md">
              Visualizar pagamentos
            </AccordionTrigger>
            <AccordionContent className="border border-t-0 rounded-b-md p-4">
              {paymentsData.length === 0 ? (
                <p className="text-muted-foreground">Nenhum pagamento registrado</p>
              ) : (
                <div className="space-y-4">
                  {paymentsData.map((payment) => (
                    <div key={payment.id} className="flex justify-between items-center border-b pb-2">
                      <div>
                        <p>{new Date(payment.data_pagamento).toLocaleDateString()} às {new Date(payment.data_pagamento).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                      <div className="font-medium text-green-600">
                        {formatCurrency(payment.valor_pago)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    );
  };

  if (loading || (historyRecords.length === 0 && !paymentsData?.length)) {
    return <EmptyHistoryState isLoading={loading} />;
  }

  return (
    <div className="space-y-6">
      {renderPaymentsAccordion()}
      
      {historyRecords.length > 0 && (
        <>
          <h2 className="text-xl font-semibold">Histórico de Quitações</h2>
          
          <Accordion type="single" collapsible className="w-full">
            {historyRecords.map((record) => (
              <AccordionItem key={record.id} value={record.id}>
                <AccordionTrigger className="hover:no-underline py-4 px-4 bg-muted/30 rounded-t-md">
                  <div className="flex justify-between w-full items-center pr-4">
                    <span>Quitação em {new Date(record.cleared_at).toLocaleDateString()} às {new Date(record.cleared_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    <span className="font-semibold text-red-600">{formatCurrency(record.balance_before)}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="border border-t-0 rounded-b-md">
                  <AccountHistoryItem
                    record={record}
                    onDeleteClick={handleDeleteClick}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </>
      )}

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
