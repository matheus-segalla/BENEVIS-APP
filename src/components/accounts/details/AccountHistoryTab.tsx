
import React from "react";
import AccountHistoryItem from "./history/AccountHistoryItem";
import EmptyHistoryState from "./history/EmptyHistoryState";
import DeleteHistoryDialog from "./dialogs/DeleteHistoryDialog";
import { useAccountHistory } from "./hooks/useAccountHistory";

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
      
      {historyRecords.map((record) => (
        <AccountHistoryItem 
          key={record.id}
          record={record}
          onDeleteClick={handleDeleteClick}
        />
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
