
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
import { useData } from "@/context/DataContext";
import { Badge } from "@/components/ui/badge";

const CustomersList: React.FC<{ onEdit: (id: string) => void, onViewAccount: (id: string) => void }> = ({ onEdit, onViewAccount }) => {
  const { customers, accounts, deleteCustomer } = useData();

  const getAccountBalance = (customerId: string) => {
    const account = accounts.find(a => a.customerId === customerId);
    return account?.balance || 0;
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Telefone</TableHead>
            <TableHead>Endereço</TableHead>
            <TableHead>Saldo em Conta</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                Nenhum cliente cadastrado
              </TableCell>
            </TableRow>
          ) : (
            customers.map((customer) => {
              const balance = getAccountBalance(customer.id);
              return (
                <TableRow key={customer.id}>
                  <TableCell>{customer.name}</TableCell>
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
                  <TableCell className="text-right flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => onViewAccount(customer.id)}>
                      Ver Conta
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onEdit(customer.id)}>
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteCustomer(customer.id)}
                    >
                      Excluir
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default CustomersList;
