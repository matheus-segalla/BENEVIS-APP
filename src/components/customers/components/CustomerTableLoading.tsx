
import React from 'react';
import { TableRow, TableCell } from "@/components/ui/table";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export const CustomerTableLoading: React.FC = () => {
  return (
    <TableRow>
      <TableCell colSpan={5} className="text-center py-8">
        <LoadingSpinner size={32} className="mx-auto mb-2" />
        <p className="text-muted-foreground">Carregando clientes...</p>
      </TableCell>
    </TableRow>
  );
};
