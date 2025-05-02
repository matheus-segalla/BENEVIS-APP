
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import TimeframeSelector from "./TimeframeSelector";
import { formatCurrency } from "@/lib/format";

interface PeriodReportProps {
  reportData: {
    sales: { count: number; value: number };
    orders: { count: number; value: number };
    combined: number;
    period: string;
  };
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  showValues?: boolean;
}

const PeriodReport: React.FC<PeriodReportProps> = ({ 
  reportData, 
  reportPeriod, 
  setReportPeriod,
  showValues = true 
}) => {
  return (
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
  );
};

export default PeriodReport;
