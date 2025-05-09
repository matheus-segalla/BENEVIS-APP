
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import TimeframeSelector from "./TimeframeSelector";
import { formatCurrency } from "@/lib/format";

interface FinancialAnalysisProps {
  dashboardData: any;
  showValues: boolean;
}

const FinancialAnalysis: React.FC<FinancialAnalysisProps> = ({
  dashboardData,
  showValues
}) => {
  const { 
    totalSales,
    totalOrders,
    combinedTotal,
    totalOutstanding,
    reportPeriod,
    setReportPeriod,
    monthlyMetrics,
    weeklyMetrics,
    dailyMetrics,
    monthlyOrderMetrics,
    weeklyOrderMetrics,
    dailyOrderMetrics
  } = dashboardData;

  // Create monthly comparison data
  const monthlyComparisonData = [
    { name: "Vendas", valor: monthlyMetrics.value },
    { name: "Pedidos", valor: monthlyOrderMetrics.value },
    { name: "Contas", valor: totalOutstanding }
  ];

  // Create daily trend data (simulate with available data)
  const dailyTrendData = [
    { name: "Hoje", vendas: dailyMetrics.value, pedidos: dailyOrderMetrics.value },
    { name: "Semana", vendas: weeklyMetrics.value / 7, pedidos: weeklyOrderMetrics.value / 7 },
    { name: "Mês", vendas: monthlyMetrics.value / 30, pedidos: monthlyOrderMetrics.value / 30 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Análise Financeira</h2>
        <TimeframeSelector 
          reportPeriod={reportPeriod}
          setReportPeriod={setReportPeriod}
          activePeriod={reportPeriod} 
          onPeriodChange={setReportPeriod}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Total de Vendas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {showValues ? formatCurrency(totalSales.value) : <span className="blur-sm select-none">R$ XX.XXX,XX</span>}
            </div>
            <p className="text-muted-foreground text-sm">
              {totalSales.count} vendas registradas
            </p>
          </CardContent>
        </Card>
        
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

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Comparativo Mensal</CardTitle>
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
        
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Tendência Diária</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyTrendData}>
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
                <Line 
                  type="monotone" 
                  dataKey="vendas" 
                  stroke="#3b82f6" 
                  name="Vendas"
                  strokeWidth={2}
                  dot={{ r: 4 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="pedidos" 
                  stroke="#10b981" 
                  name="Pedidos"
                  strokeWidth={2}
                  dot={{ r: 4 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FinancialAnalysis;
