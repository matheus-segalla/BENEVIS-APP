
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingDown, TrendingUp, Calendar, CreditCard, ShoppingCart, Activity, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatCurrency } from "@/lib/format";
import TimeframeSelector from "./TimeframeSelector";
import DashboardDateSelector from "./DateSelector";

interface ExecutiveDashboardProps {
  dashboardData: any;
  showValues: boolean;
  selectedDate?: Date;
  onDateChange: (date: Date | undefined) => void;
}

const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ 
  dashboardData,
  showValues,
  selectedDate,
  onDateChange
}) => {
  const { 
    reportPeriod,
    setReportPeriod,
    reportData,
    totalSales, 
    totalOrders, 
    combinedTotal,
    totalOutstanding,
    overdueAccounts,
    currentDate,
    lowStockProducts
  } = dashboardData;

  const formattedDate = format(
    currentDate || new Date(),
    "EEEE, d 'de' MMMM 'de' yyyy",
    { locale: ptBR }
  );

  // Function to render blurred or visible values
  const renderValue = (value: number, prefix: string = "") => {
    if (showValues) {
      return prefix + formatCurrency(value);
    }
    return <span className="blur-sm select-none">{prefix}R$ XXXXX,XX</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-semibold">Visão Geral Executiva</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <TimeframeSelector 
            reportPeriod={reportPeriod}
            setReportPeriod={setReportPeriod}
            activePeriod={reportPeriod}
            onPeriodChange={setReportPeriod}
          />
          <DashboardDateSelector
            selectedDate={selectedDate}
            onDateChange={onDateChange}
          />
        </div>
      </div>

      {/* Card Grid Layout */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {/* Total de Vendas Card */}
        <Card className="rounded-xl border-2 overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="p-1.5 rounded-md bg-primary/10 text-primary">
                <ShoppingCart className="h-4 w-4" />
              </span>
              Total de Vendas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {renderValue(reportData.sales.value)}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {showValues ? (
                `${reportData.sales.count} vendas`
              ) : (
                <span className="blur-sm select-none">XXXX vendas</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Total de Pedidos Card */}
        <Card className="rounded-xl border-2 overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="p-1.5 rounded-md bg-primary/10 text-primary">
                <Activity className="h-4 w-4" />
              </span>
              Total de Pedidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {renderValue(reportData.orders.value)}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {showValues ? (
                `${reportData.orders.count} pedidos`
              ) : (
                <span className="blur-sm select-none">XXXX pedidos</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Movimentação Total Card */}
        <Card className="rounded-xl border-2 overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="p-1.5 rounded-md bg-primary/10 text-primary">
                <DollarSign className="h-4 w-4" />
              </span>
              Movimentação Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {renderValue(reportData.combined)}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {showValues ? (
                `${reportData.sales.count + reportData.orders.count} transações`
              ) : (
                <span className="blur-sm select-none">XXXX transações</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Contas a Receber Card */}
        <Card className="rounded-xl border-2 overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <span className="p-1.5 rounded-md bg-primary/10 text-primary">
                <CreditCard className="h-4 w-4" />
              </span>
              Contas a Receber
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {renderValue(totalOutstanding)}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {overdueAccounts.length > 0 ? 
                `${overdueAccounts.length} contas em atraso` : 
                '0 contas em atraso'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Period Report */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <CardTitle>Relatório de Desempenho: {reportData.period}</CardTitle>
            <TimeframeSelector 
              reportPeriod={reportPeriod}
              setReportPeriod={setReportPeriod}
              activePeriod={reportPeriod}
              onPeriodChange={setReportPeriod}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Vendas</p>
              <p className="text-2xl font-bold">
                {showValues ? (
                  formatCurrency(reportData.sales.value)
                ) : (
                  <span className="blur-sm select-none">R$ XXXXX,XX</span>
                )}
              </p>
              <p className="text-sm text-muted-foreground">{reportData.sales.count} vendas no período</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Pedidos</p>
              <p className="text-2xl font-bold">
                {showValues ? (
                  formatCurrency(reportData.orders.value)
                ) : (
                  <span className="blur-sm select-none">R$ XXXXX,XX</span>
                )}
              </p>
              <p className="text-sm text-muted-foreground">{reportData.orders.count} pedidos no período</p>
            </div>
            
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Total Combinado</p>
              <p className="text-2xl font-bold">
                {showValues ? (
                  formatCurrency(reportData.combined)
                ) : (
                  <span className="blur-sm select-none">R$ XXXXX,XX</span>
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                {reportData.sales.count + reportData.orders.count} transações no período
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-amber-500" />
              Alertas de Estoque Baixo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length > 0 ? (
              <div className="space-y-2">
                {lowStockProducts.slice(0, 3).map((product) => (
                  <div key={product.id} className="flex justify-between items-center border-b pb-2">
                    <span className="font-medium">{product.name}</span>
                    <span className="text-amber-600 text-sm">Estoque baixo</span>
                  </div>
                ))}
                {lowStockProducts.length > 3 && (
                  <div className="text-xs text-muted-foreground text-right pt-1">
                    + {lowStockProducts.length - 3} produtos com estoque baixo
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Não há produtos com estoque baixo
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-red-500" />
              Contas a Receber Próximas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {overdueAccounts.length > 0 ? (
              <div className="space-y-2">
                {overdueAccounts.slice(0, 3).map((account) => (
                  <div key={account.id} className="flex justify-between items-center border-b pb-2">
                    <span className="font-medium">{account.customerName}</span>
                    <span className={showValues ? "text-red-500" : "blur-sm select-none"}>
                      {showValues ? formatCurrency(account.balance) : "R$ XXXX,XX"}
                    </span>
                  </div>
                ))}
                {overdueAccounts.length > 3 && (
                  <div className="text-xs text-muted-foreground text-right pt-1">
                    + {overdueAccounts.length - 3} contas a receber pendentes
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Não há contas a receber pendentes
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="text-right text-sm text-muted-foreground">
        <div className="flex items-center justify-end">
          <Calendar className="mr-2 h-4 w-4" />
          <span>{formattedDate}</span>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDashboard;
