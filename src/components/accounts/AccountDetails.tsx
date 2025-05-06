
import React, { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardFooter,
  CardDescription
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import { CreditCard, Package, Banknote } from "lucide-react";

type AccountDetailsProps = {
  customerId: string;
};

const AccountDetails: React.FC<AccountDetailsProps> = ({ customerId }) => {
  const { accounts, getAccountForCustomer, findCustomerById } = useData();
  const [activeTab, setActiveTab] = useState("items");
  
  const account = getAccountForCustomer(customerId);
  const customer = findCustomerById(customerId);
  
  if (!account || !customer) {
    return (
      <Card className="p-6">
        <div className="text-center py-10">
          <h3 className="text-lg font-medium">Cliente não possui conta</h3>
          <p className="text-muted-foreground mt-2">Este cliente não possui uma conta ativa.</p>
        </div>
      </Card>
    );
  }
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{customer.name}</CardTitle>
              <CardDescription>{customer.phone} • {customer.address}</CardDescription>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Saldo Devedor</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(account.balance)}
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-gray-50 p-3 rounded">
              <p className="text-xs text-muted-foreground">Total em Débitos</p>
              <p className="text-lg font-semibold">
                {formatCurrency(account.items
                  .filter(item => item.type === 'debit')
                  .reduce((sum, item) => sum + item.amount, 0)
                )}
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded">
              <p className="text-xs text-muted-foreground">Total em Créditos</p>
              <p className="text-lg font-semibold">
                {formatCurrency(account.items
                  .filter(item => item.type === 'credit')
                  .reduce((sum, item) => sum + item.amount, 0)
                )}
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded">
              <p className="text-xs text-muted-foreground">Total já Pago</p>
              <p className="text-lg font-semibold">
                {formatCurrency(account.total_abatido || 0)}
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded">
              <p className="text-xs text-muted-foreground">Quantidade de Itens</p>
              <p className="text-lg font-semibold">
                {account.items.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="items" className="flex-1">
                <Package className="mr-2 h-4 w-4" />
                Movimentações
              </TabsTrigger>
              <TabsTrigger value="payments" className="flex-1">
                <Banknote className="mr-2 h-4 w-4" />
                Pagamentos
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <TabsContent value="items" className="pt-2">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[120px]">Data</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead className="w-[100px] text-right">Valor</TableHead>
                    <TableHead className="w-[100px] text-right">Tipo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {account.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                        Nenhum item na conta
                      </TableCell>
                    </TableRow>
                  ) : (
                    account.items
                      .sort((a, b) => b.date.getTime() - a.date.getTime())
                      .map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{format(item.date, 'dd/MM/yyyy')}</TableCell>
                          <TableCell>{item.description}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.amount)}
                          </TableCell>
                          <TableCell className={`text-right font-medium ${
                            item.type === 'debit' ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {item.type === 'debit' ? 'Débito' : 'Crédito'}
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="payments" className="pt-2">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Valor Pago</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {account.payments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center py-4 text-muted-foreground">
                        Nenhum pagamento registrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    account.payments
                      .sort((a, b) => b.date.getTime() - a.date.getTime())
                      .map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{format(payment.date, 'dd/MM/yyyy')}</TableCell>
                          <TableCell className="text-right font-medium text-green-600">
                            {formatCurrency(payment.amount)}
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button variant="outline">
            <CreditCard className="mr-2 h-4 w-4" />
            Registrar Pagamento
          </Button>
          <Button>
            <Package className="mr-2 h-4 w-4" />
            Adicionar Item
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AccountDetails;
