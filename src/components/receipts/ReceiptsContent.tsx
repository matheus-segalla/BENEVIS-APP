
import React from "react";
import ReceiptsTable from "./ReceiptsTable";
import type { Receipt } from "@/types/receipts";

type ReceiptsContentProps = {
  activePeriod: "today" | "weekly" | "all";
  todayReceipts: Receipt[];
  recentReceipts: Receipt[];
  allReceipts: Receipt[];
  onViewReceipt: (receipt: Receipt) => void;
  onEditReceipt: (receipt: Receipt) => void;
  onDeleteReceipt: (receiptId: string) => void;
  isProcessingAction?: boolean;
};

const ReceiptsContent: React.FC<ReceiptsContentProps> = ({
  activePeriod,
  todayReceipts,
  recentReceipts,
  allReceipts,
  onViewReceipt,
  onEditReceipt,
  onDeleteReceipt,
  isProcessingAction,
}) => {
  let displayedReceipts: Receipt[] = [];

  switch (activePeriod) {
    case "today":
      displayedReceipts = todayReceipts;
      break;
    case "weekly":
      displayedReceipts = recentReceipts;
      break;
    case "all":
      displayedReceipts = allReceipts;
      break;
    default:
      displayedReceipts = allReceipts;
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold mb-2">
          {activePeriod === "today"
            ? "Recibos de Hoje"
            : activePeriod === "weekly"
            ? "Recibos da Semana"
            : "Todos os Recibos"}
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          {displayedReceipts.length} recibo{displayedReceipts.length !== 1 ? "s" : ""} encontrado{displayedReceipts.length !== 1 ? "s" : ""}
        </p>
      </div>

      <ReceiptsTable
        receipts={displayedReceipts}
        onViewReceipt={onViewReceipt}
        onEditReceipt={onEditReceipt}
        onDeleteReceipt={onDeleteReceipt}
        isProcessingAction={isProcessingAction}
      />
    </div>
  );
};

export default ReceiptsContent;
