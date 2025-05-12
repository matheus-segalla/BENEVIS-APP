
import React from "react";
import { Table, TableBody } from "@/components/ui/table";
import ReceiptsTableHeader from "./ReceiptsTableHeader";
import ReceiptsTableRow from "./ReceiptsTableRow";
import ReceiptsTableEmpty from "./ReceiptsTableEmpty";
import type { Receipt } from "@/types/receipts";

type ReceiptsTableProps = {
  receipts: Receipt[];
  onViewReceipt: (receipt: Receipt) => void;
  onEditReceipt: (receipt: Receipt) => void;
  onDeleteReceipt: (receiptId: string) => void;
  isProcessingAction?: boolean;
};

const ReceiptsTable: React.FC<ReceiptsTableProps> = ({
  receipts,
  onViewReceipt,
  onEditReceipt,
  onDeleteReceipt,
  isProcessingAction = false,
}) => {
  return (
    <div className="rounded-lg border">
      <Table>
        <ReceiptsTableHeader />
        <TableBody>
          {receipts.length === 0 ? (
            <ReceiptsTableEmpty />
          ) : (
            receipts.map((receipt) => (
              <ReceiptsTableRow
                key={receipt.id}
                receipt={receipt}
                onView={onViewReceipt}
                onEdit={onEditReceipt}
                onDelete={onDeleteReceipt}
                isProcessingAction={isProcessingAction}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default ReceiptsTable;
