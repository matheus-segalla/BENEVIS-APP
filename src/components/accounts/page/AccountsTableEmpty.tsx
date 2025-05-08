
import React from "react";
import { TableCell, TableRow } from "@/components/ui/table";

const AccountsTableEmpty: React.FC = () => {
  return (
    <TableRow>
      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
        Nenhuma conta encontrada
      </TableCell>
    </TableRow>
  );
};

export default AccountsTableEmpty;
