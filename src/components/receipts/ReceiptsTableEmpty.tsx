
import React from "react";
import { TableCell, TableRow } from "@/components/ui/table";

const ReceiptsTableEmpty: React.FC = () => {
  return (
    <TableRow>
      <TableCell colSpan={4} className="h-24 text-center">
        <div className="flex flex-col items-center justify-center text-gray-500">
          <p>Nenhum recibo encontrado.</p>
          <p className="text-sm">Crie um novo recibo ou ajuste os filtros.</p>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default ReceiptsTableEmpty;
