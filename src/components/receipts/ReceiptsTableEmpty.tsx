
import React from "react";
import { TableCell, TableRow } from "@/components/ui/table";

const ReceiptsTableEmpty: React.FC = () => {
  return (
    <TableRow>
      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
        Nenhum recibo encontrado
      </TableCell>
    </TableRow>
  );
};

export default ReceiptsTableEmpty;
