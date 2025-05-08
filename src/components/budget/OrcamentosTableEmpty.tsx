
import React from "react";
import { TableCell, TableRow } from "@/components/ui/table";

const OrcamentosTableEmpty: React.FC = () => {
  return (
    <TableRow>
      <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
        Nenhum orçamento encontrado
      </TableCell>
    </TableRow>
  );
};

export default OrcamentosTableEmpty;
