
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Customer } from "@/types/models";

type CustomerListTableProps = {
  customers: Customer[];
  selectedCustomerId: string | null;
  onSelectCustomer: (customerId: string) => void;
  itemsPerPage: number;
};

const CustomerListTable: React.FC<CustomerListTableProps> = ({
  customers,
  selectedCustomerId,
  onSelectCustomer,
  itemsPerPage,
}) => {
  const renderTableRows = () => {
    const rows = [];
    
    // Add actual customer rows
    customers.forEach((customer) => {
      rows.push(
        <TableRow key={customer.id} className={selectedCustomerId === customer.id ? "bg-muted" : ""}>
          <TableCell>{customer.name}</TableCell>
          <TableCell>{customer.phone}</TableCell>
          <TableCell>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSelectCustomer(customer.id)}
            >
              Selecionar
            </Button>
          </TableCell>
        </TableRow>
      );
    });

    // Add empty rows to maintain consistent height
    const emptyRowsNeeded = itemsPerPage - customers.length;
    for (let i = 0; i < emptyRowsNeeded; i++) {
      rows.push(
        <TableRow key={`empty-${i}`} className="h-12">
          <TableCell>&nbsp;</TableCell>
          <TableCell>&nbsp;</TableCell>
          <TableCell>&nbsp;</TableCell>
        </TableRow>
      );
    }

    return rows;
  };

  const renderEmptyState = (message: string) => {
    const rows = [];
    
    rows.push(
      <TableRow key="empty-message">
        <TableCell colSpan={3} className="text-center py-4 h-12">
          {message}
        </TableCell>
      </TableRow>
    );

    // Fill remaining rows with empty space
    for (let i = 0; i < itemsPerPage - 1; i++) {
      rows.push(
        <TableRow key={`empty-fill-${i}`} className="h-12">
          <TableCell>&nbsp;</TableCell>
          <TableCell>&nbsp;</TableCell>
          <TableCell>&nbsp;</TableCell>
        </TableRow>
      );
    }

    return rows;
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Table>
        <TableHeader className="sticky top-0 bg-white z-10">
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Telefone</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.length === 0 ? 
            renderEmptyState("Nenhum cliente encontrado") : 
            renderTableRows()
          }
        </TableBody>
      </Table>
    </div>
  );
};

export default CustomerListTable;
