
import React from "react";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

const ReceiptsTableHeader: React.FC = () => {
  return (
    <TableHeader>
      <TableRow className="bg-receipt-50">
        <TableHead className="font-semibold text-receipt-900">Cliente</TableHead>
        <TableHead className="font-semibold text-receipt-900">Data</TableHead>
        <TableHead className="font-semibold text-receipt-900">Total</TableHead>
        <TableHead className="text-right font-semibold text-receipt-900">Ações</TableHead>
      </TableRow>
    </TableHeader>
  );
};

export default ReceiptsTableHeader;
