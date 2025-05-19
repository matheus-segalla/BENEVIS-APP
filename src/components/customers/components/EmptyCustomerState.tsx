
import React from 'react';
import { TableRow, TableCell } from "@/components/ui/table";
import { AlertTriangle } from "lucide-react";

interface EmptyCustomerStateProps {
  searchTerm: string;
}

export const EmptyCustomerState: React.FC<EmptyCustomerStateProps> = ({ searchTerm }) => {
  return (
    <TableRow>
      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
        {searchTerm ? (
          <>
            <AlertTriangle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            Nenhum cliente encontrado para "{searchTerm}"
          </>
        ) : (
          <>
            Nenhum cliente cadastrado
          </>
        )}
      </TableCell>
    </TableRow>
  );
};
