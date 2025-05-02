
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import TimeframeSelector from "./TimeframeSelector";
import { formatCurrency } from "@/lib/format";

interface OrderPeriodReportProps {
  reportData: {
    orders: { count: number; value: number };
    period: string;
  };
  totalOrdersValue: number;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  showValues?: boolean;
}

const OrderPeriodReport: React.FC<OrderPeriodReportProps> = ({ 
  reportData, 
  totalOrdersValue,
  reportPeriod, 
  setReportPeriod,
  showValues = true
}) => {
  // Calcular a porcentagem que os pedidos do período representam do total
  const percentage = totalOrdersValue > 0 
    ? ((reportData.orders.value / totalOrdersValue) * 100).toFixed(1)
    : "0.0";

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <CardTitle>Relatório de Pedidos: {reportData.period}</CardTitle>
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
            <p className="text-sm text-muted-foreground">Total de Pedidos no Período</p>
            <p className="text-2xl font-bold">{reportData.orders.count}</p>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Valor Total no Período</p>
            <p className="text-2xl font-bold">
              {showValues ? (
                formatCurrency(reportData.orders.value)
              ) : (
                <span className="blur-sm select-none">R$ XXXXX,XX</span>
              )}
            </p>
          </div>
          
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">% do Total Geral</p>
            <p className="text-2xl font-bold">
              {showValues ? `${percentage}%` : <span className="blur-sm select-none">XX,X%</span>}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderPeriodReport;
