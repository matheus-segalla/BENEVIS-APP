
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import TimeframeSelector from "./TimeframeSelector";
import { formatCurrency } from "@/lib/format";

interface ReportData {
  sales: {
    count: number;
    value: number;
  };
  orders: {
    count: number;
    value: number;
  };
  combined: number;
  period: string;
}

interface PeriodReportProps {
  reportData: ReportData;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
}

const PeriodReport: React.FC<PeriodReportProps> = ({ 
  reportData, 
  reportPeriod, 
  setReportPeriod 
}) => {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex justify-between items-center">
          <span>Relatório: {reportData.period}</span>
          <TimeframeSelector 
            reportPeriod={reportPeriod} 
            setReportPeriod={setReportPeriod} 
          />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <h3 className="text-lg font-medium mb-1">Vendas</h3>
            <p className="text-2xl font-bold">{formatCurrency(reportData.sales.value)}</p>
            <p className="text-sm text-muted-foreground">{reportData.sales.count} vendas</p>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-1">Pedidos</h3>
            <p className="text-2xl font-bold">{formatCurrency(reportData.orders.value)}</p>
            <p className="text-sm text-muted-foreground">{reportData.orders.count} pedidos</p>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-1">Total</h3>
            <p className="text-2xl font-bold">{formatCurrency(reportData.combined)}</p>
            <p className="text-sm text-muted-foreground">
              {reportData.sales.count + reportData.orders.count} transações
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PeriodReport;
