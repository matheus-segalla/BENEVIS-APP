
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatCurrency } from "@/lib/format";

interface SellerPerformanceChartProps {
  sellerChartData: Array<{ seller: string; valor: number }>;
  showValues?: boolean;
}

const SellerPerformanceChart: React.FC<SellerPerformanceChartProps> = ({ sellerChartData, showValues = true }) => {
  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>Desempenho por Vendedor</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sellerChartData}
              margin={{
                top: 10,
                right: 30,
                left: 30,
                bottom: 30,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="seller" 
                angle={-45} 
                textAnchor="end" 
                height={70} 
              />
              <YAxis 
                tickFormatter={(value) => {
                  if (!showValues) return "XXXX";
                  return formatCurrency(value).replace('R$', '');
                }}
              />
              <Tooltip 
                formatter={(value: number) => {
                  if (!showValues) return ["XXXX", "Valor"];
                  return [formatCurrency(value), "Valor"];
                }}
                contentStyle={!showValues ? { display: 'none' } : undefined}
              />
              <Bar 
                dataKey="valor" 
                fill={showValues ? "#3b82f6" : "#cccccc"} 
                name="Valor em Vendas" 
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default SellerPerformanceChart;
