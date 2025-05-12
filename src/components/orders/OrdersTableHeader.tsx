
import React from "react";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

const OrdersTableHeader: React.FC = () => {
  return (
    <TableHeader>
      <TableRow className="bg-muted">
        <TableHead className="font-semibold text-black">Código</TableHead>
        <TableHead className="font-semibold text-black">Tipo</TableHead>
        <TableHead className="font-semibold text-black">Cliente</TableHead>
        <TableHead className="font-semibold text-black">Data</TableHead>
        <TableHead className="font-semibold text-black">Total</TableHead>
        <TableHead className="font-semibold text-black">Vendedor</TableHead>
        <TableHead className="text-right font-semibold text-black">Ações</TableHead>
      </TableRow>
    </TableHeader>
  );
};

export default OrdersTableHeader;
