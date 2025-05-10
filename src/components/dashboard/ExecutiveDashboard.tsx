
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingDown, TrendingUp, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import StatCard from "./StatCard";
import { formatCurrency } from "@/lib/format";
import TimeframeSelector from "./TimeframeSelector";
import DashboardDateSelector from "./DateSelector";
import PeriodReport from "./PeriodReport";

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
    totalSales, 
    totalOrders, 
    totalOutstanding, 
    reportData,
    reportPeriod,
    setReportPeriod,
    combinedTotal,
    currentDate,
    lowStockProducts,
    overdueAccounts
  } = dashboardData;

  const formattedDate = format(
    currentDate || new Date(),
    "EEEE, d 'de' MMMM 'de' yyyy",
    { locale: ptBR }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-semibold">Visão Geral Executiva</h2>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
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

      <div className="grid gap-4 grid-cols-1 md:grid-cols-4">
        <StatCard
          title="Total de Vendas"
          value={formatCurrency(totalSales.value)}
          subtitle={`${totalSales.count} vendas`}
          icon={<TrendingUp className="h-4 w-4" />}
          blurred={!showValues}
        />
        <StatCard
          title="Total de Pedidos"
          value={formatCurrency(totalOrders.value)}
          subtitle={`${totalOrders.count} pedidos`}
          icon={<TrendingUp className="h-4 w-4" />}
          blurred={!showValues}
        />
        <StatCard
          title="Movimentação Total"
          value={formatCurrency(combinedTotal)}
          subtitle="Vendas + Pedidos combinados"
          icon={<TrendingUp className="h-4 w-4" />}
          blurred={!showValues}
        />
        <StatCard
          title="Contas a Receber"
          value={formatCurrency(totalOutstanding)}
          subtitle={overdueAccounts.length > 0 ? `${overdueAccounts.length} contas em atraso` : '0 contas em atraso'}
          icon={<TrendingDown className="h-4 w-4" />}
          blurred={!showValues}
        />
      </div>

      <PeriodReport 
        reportData={reportData} 
        reportPeriod={reportPeriod} 
        setReportPeriod={setReportPeriod}
        showValues={showValues}
      />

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
