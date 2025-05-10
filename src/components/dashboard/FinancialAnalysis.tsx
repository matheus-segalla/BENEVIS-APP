
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import TimeframeSelector from "./TimeframeSelector";
import { formatCurrency } from "@/lib/format";
import DashboardDateSelector from "./DateSelector";
import OrderPeriodReport from "./OrderPeriodReport";

interface FinancialAnalysisProps {
  dashboardData: any;
  showValues: boolean;
  selectedDate?: Date;
  onDateChange: (date: Date | undefined) => void;
}

const FinancialAnalysis: React.FC<FinancialAnalysisProps> = ({
  dashboardData,
  showValues,
  selectedDate,
  onDateChange
}) => {
  const { 
    totalSales,
    totalOrders,
    combinedTotal,
    totalOutstanding,
    reportPeriod,
    setReportPeriod,
    reportData,
    monthlyMetrics,
    monthlyOrderMetrics
  } = dashboardData;

  // Create monthly comparison data focusing on orders
  const monthlyComparisonData = [
    { name: "Pedidos", valor: monthlyOrderMetrics.value },
    { name: "Contas", valor: totalOutstanding },
    { name: "Vendas", valor: monthlyMetrics.value }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-semibold">Análise Financeira de Pedidos</h2>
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

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total de Pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {showValues ? formatCurrency(totalOrders.value) : <span className="blur-sm select-none">R$ XX.XXX,XX</span>}
            </div>
            <p className="text-muted-foreground text-sm">
              {totalOrders.count} pedidos registrados
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Contas a Receber</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {showValues ? formatCurrency(totalOutstanding) : <span className="blur-sm select-none">R$ XX.XXX,XX</span>}
            </div>
            <p className="text-muted-foreground text-sm">
              Valores pendentes de recebimento
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Movimentação Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {showValues ? formatCurrency(combinedTotal) : <span className="blur-sm select-none">R$ XX.XXX,XX</span>}
            </div>
            <p className="text-muted-foreground text-sm">
              Vendas + Pedidos combinados
            </p>
          </CardContent>
        </Card>
      </div>

      <OrderPeriodReport 
        reportData={reportData} 
        totalOrdersValue={totalOrders.value}
        reportPeriod={reportPeriod} 
        setReportPeriod={setReportPeriod}
        showValues={showValues}
      />

      <Card>
        <CardHeader>
          <CardTitle>Comparativo Mensal de Pedidos</CardTitle>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis 
                tickFormatter={(value) => {
                  if (!showValues) return "XXXX";
                  return formatCurrency(value).replace('R$', '');
                }}
              />
              <Tooltip 
                formatter={(value: any) => {
                  if (!showValues) return ["XXXX", ""];
                  return [formatCurrency(value), ""];
                }}
                contentStyle={!showValues ? { display: 'none' } : undefined}
              />
              <Legend />
              <Bar 
                dataKey="valor" 
                fill={showValues ? "#3b82f6" : "#cccccc"} 
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default FinancialAnalysis;
