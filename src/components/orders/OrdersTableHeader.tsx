
import React from "react";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function OrdersTableHeader() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead className="w-[30%]">Cliente</TableHead>
        <TableHead className="w-[20%]">Vendedor</TableHead>
        <TableHead className="w-[15%]">Data</TableHead>
        <TableHead className="w-[15%]">Total</TableHead>
        <TableHead className="w-[20%] text-right">Ações</TableHead>
      </TableRow>
    </TableHeader>
  );
}
