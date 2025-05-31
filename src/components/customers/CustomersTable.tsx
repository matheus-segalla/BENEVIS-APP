
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2 } from "lucide-react";
import type { Customer } from "@/types/models";

interface CustomersTableProps {
  customers: Customer[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  getAccountBalance: (customerId: string) => number;
}

const CustomersTable: React.FC<CustomersTableProps> = ({
  customers,
  onEdit,
  onDelete,
  getAccountBalance,
}) => {
  return (
    <div className="hidden md:block">
      <div className="rounded-xl border-2 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted">
              <TableHead className="font-semibold text-black">Nome</TableHead>
              <TableHead className="font-semibold text-black">Telefone</TableHead>
              <TableHead className="font-semibold text-black">Endereço</TableHead>
              <TableHead className="font-semibold text-black">Saldo em Conta</TableHead>
              <TableHead className="text-right font-semibold text-black">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  Nenhum cliente encontrado
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => {
                const balance = getAccountBalance(customer.id);
                return (
                  <TableRow key={customer.id} className="hover:bg-muted/50 group">
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell>{customer.address}</TableCell>
                    <TableCell>
                      {balance > 0 ? (
                        <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
                          R$ {balance.toFixed(2)}
                        </Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                          R$ 0,00
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => onEdit(customer.id)}>
                          <Pencil size={14} className="mr-1" />
                          Editar
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => onDelete(customer.id)}
                        >
                          <Trash2 size={14} className="mr-1" />
                          Excluir
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default CustomersTable;
