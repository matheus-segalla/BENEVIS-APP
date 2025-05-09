
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { User, TrendingUp, AlertCircle, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";

interface CustomerInsightsProps {
  dashboardData: any;
  showValues: boolean;
}

const CustomerInsights: React.FC<CustomerInsightsProps> = ({
  dashboardData,
  showValues
}) => {
  const { customers, accounts, topCustomers, overdueAccounts, totalOutstanding } = dashboardData;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Insights de Clientes</h2>
        <div className="flex gap-2">
          <Link to="/clientes">
            <Button variant="outline" size="sm">
              <User className="h-4 w-4 mr-2" />
              Clientes
            </Button>
          </Link>
          <Link to="/contas">
            <Button variant="outline" size="sm">
              <Wallet className="h-4 w-4 mr-2" />
              Contas
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total de Clientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center p-6">
              <User className="h-8 w-8 mb-2 text-primary" />
              <span className="text-3xl font-bold">{customers.length}</span>
              <span className="text-muted-foreground text-sm">clientes cadastrados</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Contas Ativas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center p-6">
              <Wallet className="h-8 w-8 mb-2 text-primary" />
              <span className="text-3xl font-bold">{accounts.filter(a => a.balance > 0).length}</span>
              <span className="text-muted-foreground text-sm">contas com saldo</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total a Receber</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center p-6">
              <TrendingUp className="h-8 w-8 mb-2 text-primary" />
              {showValues ? (
                <span className="text-3xl font-bold">{formatCurrency(totalOutstanding)}</span>
              ) : (
                <span className="text-3xl font-bold blur-sm select-none">R$ XX.XXX,XX</span>
              )}
              <span className="text-muted-foreground text-sm">em contas a receber</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-green-500" />
              Top 5 Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topCustomers.length > 0 ? (
              <div className="space-y-4">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left font-medium text-muted-foreground text-sm">Cliente</th>
                      <th className="text-right font-medium text-muted-foreground text-sm">Pedidos</th>
                      <th className="text-right font-medium text-muted-foreground text-sm">
                        {showValues ? "Valor Total" : ""}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCustomers.map((customer) => (
                      <tr key={customer.id} className="border-b">
                        <td className="py-2">{customer.name}</td>
                        <td className="py-2 text-right">{customer.orderCount}</td>
                        <td className="py-2 text-right">
                          {showValues ? formatCurrency(customer.totalPurchases) : (
                            <span className="blur-sm select-none">R$ XXXX,XX</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Não há dados de clientes disponíveis
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-red-500" />
              Contas a Receber Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {overdueAccounts.length > 0 ? (
              <div className="space-y-4">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left font-medium text-muted-foreground text-sm">Cliente</th>
                      <th className="text-right font-medium text-muted-foreground text-sm">Dias</th>
                      <th className="text-right font-medium text-muted-foreground text-sm">
                        {showValues ? "Valor" : ""}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueAccounts.map((account) => (
                      <tr key={account.id} className="border-b">
                        <td className="py-2">{account.customerName}</td>
                        <td className="py-2 text-right">{account.daysOverdue}</td>
                        <td className="py-2 text-right">
                          {showValues ? (
                            <span className="text-red-500">{formatCurrency(account.balance)}</span>
                          ) : (
                            <span className="blur-sm select-none">R$ XXXX,XX</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Não há contas a receber pendentes
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerInsights;
