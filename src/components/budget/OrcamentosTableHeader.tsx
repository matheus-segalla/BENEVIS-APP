
import React from "react";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

const OrcamentosTableHeader: React.FC = () => {
  return (
    <TableHeader>
      <TableRow className="bg-gray-100">
        <TableHead className="font-semibold text-black">Cliente</TableHead>
        <TableHead className="font-semibold text-black">Data</TableHead>
        <TableHead className="font-semibold text-black">Validade</TableHead>
        <TableHead className="font-semibold text-black">Total</TableHead>
        <TableHead className="text-right font-semibold text-black">Ações</TableHead>
      </TableRow>
    </TableHeader>
  );
};

export default OrcamentosTableHeader;
