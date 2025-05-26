
import React from "react";
import HistoryRecordCard from "./HistoryRecordCard";

type HistoryRecordsListProps = {
  historyRecords: any[];
  onViewRecord: (record: any) => void;
  onPrintHistory: (record: any) => void;
  onDeleteClick: (recordId: string) => void;
};

const HistoryRecordsList: React.FC<HistoryRecordsListProps> = ({
  historyRecords,
  onViewRecord,
  onPrintHistory,
  onDeleteClick
}) => {
  if (historyRecords.length === 0) return null;

  return (
    <>
      <h2 className="text-xl font-semibold">Histórico de Quitações</h2>
      
      <div className="grid gap-4">
        {historyRecords.map((record) => (
          <HistoryRecordCard
            key={record.id}
            record={record}
            onViewRecord={onViewRecord}
            onPrintHistory={onPrintHistory}
            onDeleteClick={onDeleteClick}
          />
        ))}
      </div>
    </>
  );
};

export default HistoryRecordsList;
