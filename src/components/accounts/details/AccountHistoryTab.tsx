
import React, { useState } from "react";
import { formatCurrency } from "@/lib/format";
import EmptyHistoryState from "./history/EmptyHistoryState";
import DeleteHistoryDialog from "./dialogs/DeleteHistoryDialog";
import ViewHistoryAccountDialog from "./dialogs/ViewHistoryAccountDialog";
import TotalSpentCard from "./history/TotalSpentCard";
import PaymentsHistoryAccordion from "./history/PaymentsHistoryAccordion";
import HistoryRecordsList from "./history/HistoryRecordsList";
import PrintableHistoryItem from "./history/PrintableHistoryItem";
import { useAccountHistory } from "./hooks/useAccountHistory";
import { handleHistoryPrint } from "./history/handleHistoryPrint";

type AccountHistoryProps = {
  customerId: string;
  paymentsData?: any[];
};

const AccountHistoryTab: React.FC<AccountHistoryProps> = ({ customerId, paymentsData }) => {
  const {
    historyRecords,
    loading,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isDeleting,
    handleDeleteClick,
    handleConfirmDelete,
    totalSpent
  } = useAccountHistory(customerId);

  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

  const handlePrintHistory = (record: any) => {
    const printRef = { current: document.createElement('div') };
    printRef.current.innerHTML = `
      <div>
        <h1>Histórico de Quitação</h1>
        <p>Data: ${new Date(record.cleared_at).toLocaleDateString()}</p>
        <p>Total: ${formatCurrency(record.balance_before)}</p>
      </div>
    `;
    handleHistoryPrint(printRef);
  };

  const handleViewRecord = (record: any) => {
    setSelectedRecord(record);
    setIsViewDialogOpen(true);
  };

  if (loading || (historyRecords.length === 0 && !paymentsData?.length)) {
    return <EmptyHistoryState isLoading={loading} />;
  }

  return (
    <div className="space-y-6">
      <PaymentsHistoryAccordion paymentsData={paymentsData} />
      
      <TotalSpentCard totalSpent={totalSpent} historyRecordsCount={historyRecords.length} />
      
      <HistoryRecordsList
        historyRecords={historyRecords}
        onViewRecord={handleViewRecord}
        onPrintHistory={handlePrintHistory}
        onDeleteClick={handleDeleteClick}
      />

      {/* Hidden printable content */}
      <div className="hidden">
        {historyRecords.map((record) => (
          <PrintableHistoryItem key={`print-${record.id}`} record={record} />
        ))}
      </div>

      <ViewHistoryAccountDialog
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        record={selectedRecord}
        onPrint={handlePrintHistory}
        onDelete={(recordId) => {
          setIsViewDialogOpen(false);
          handleDeleteClick(recordId);
        }}
      />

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
