
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import { Separator } from "@/components/ui/separator";

type AccountDetailsProps = {
  customerId: string;
};

const AccountDetails: React.FC<AccountDetailsProps> = ({ customerId }) => {
  const { getAccountForCustomer, findCustomerById, addPaymentToAccount } = useData();
  const [paymentAmount, setPaymentAmount] = useState("");

  const account = getAccountForCustomer(customerId);
  const customer = findCustomerById(customerId);

  if (!account || !customer) {
    return <div>Conta não encontrada</div>;
  }

  const handleAddPayment = () => {
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0 || amount > account.balance) {
      return;
    }
    addPaymentToAccount(customerId, amount);
    setPaymentAmount("");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Conta Cliente: {customer.name}</h2>
        <div className="text-xl font-semibold">
          Saldo Atual:{" "}
          <span className={account.balance > 0 ? "text-red-600" : "text-green-600"}>
            {formatCurrency(account.balance)}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Histórico de Movimentações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-[400px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {account.items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                        Nenhuma movimentação registrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    account.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.date.toLocaleDateString()}</TableCell>
                        <TableCell>{item.description}</TableCell>
                        <TableCell>
                          <span
                            className={
                              item.type === "debit" ? "text-red-600" : "text-green-600"
                            }
                          >
                            {item.type === "debit" ? "Débito" : "Crédito"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={
                              item.type === "debit" ? "text-red-600" : "text-green-600"
                            }
                          >
                            {item.type === "debit" ? "+ " : "- "}
                            {formatCurrency(item.amount)}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pagamentos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-medium mb-3">Histórico de Pagamentos</h3>
              <div className="max-h-[200px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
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
                      account.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>{payment.date.toLocaleDateString()}</TableCell>
                          <TableCell className="text-right text-green-600">
                            {formatCurrency(payment.amount)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-lg font-medium mb-3">Registrar Pagamento</h3>
              <div className="flex space-x-2">
                <Input
                  type="number"
                  placeholder="Valor do pagamento"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  min="0.01"
                  step="0.01"
                  max={account.balance}
                />
                <Button
                  onClick={handleAddPayment}
                  className="bg-construction-600 hover:bg-construction-700"
                  disabled={parseFloat(paymentAmount) <= 0 || parseFloat(paymentAmount) > account.balance}
                >
                  Registrar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AccountDetails;
