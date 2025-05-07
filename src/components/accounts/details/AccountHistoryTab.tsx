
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

type AccountHistoryProps = {
  customerId: string;
};

const AccountHistoryTab: React.FC<AccountHistoryProps> = ({ customerId }) => {
  const {
    historyRecords,
    loading,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isDeleting,
    handleDeleteClick,
    handleConfirmDelete
  } = useAccountHistory(customerId);

  if (loading || historyRecords.length === 0) {
    return <EmptyHistoryState isLoading={loading} />;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Histórico de Quitações</h2>
      
      <Accordion type="single" collapsible className="w-full">
        {historyRecords.map((record) => (
          <AccordionItem key={record.id} value={record.id}>
            <AccordionTrigger className="hover:no-underline py-4 px-4 bg-muted/30 rounded-t-md">
              <div className="flex justify-between w-full items-center pr-4">
                <span>Quitação em {new Date(record.cleared_at).toLocaleDateString()} às {new Date(record.cleared_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                <span className="font-semibold text-red-600">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(record.balance_before)}</span>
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
