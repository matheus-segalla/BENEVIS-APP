
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import TimeframeSelector from "./TimeframeSelector";
import { formatCurrency } from "@/lib/format";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface OrderPeriodReportProps {
  reportData: {
    orders: {
      count: number;
      value: number;
    };
    period: string;
  };
  totalOrdersValue: number;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const OrderPeriodReport: React.FC<OrderPeriodReportProps> = ({ 
  reportData, 
  totalOrdersValue, 
  reportPeriod, 
  setReportPeriod 
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>Pedidos por Período</span>
          <TimeframeSelector 
            reportPeriod={reportPeriod} 
            setReportPeriod={setReportPeriod}
          />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-lg font-medium mb-1">{reportData.period}</h3>
            <p className="text-2xl font-bold">{formatCurrency(reportData.orders.value)}</p>
            <p className="text-sm text-muted-foreground">{reportData.orders.count} pedidos</p>
          </div>
          
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: reportData.period, value: reportData.orders.value },
                    { name: 'Total', value: Math.max(0, totalOrdersValue - reportData.orders.value) }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={60}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {[0, 1].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderPeriodReport;
