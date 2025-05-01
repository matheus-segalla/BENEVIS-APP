
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface SellerPerformanceProps {
  sellerChartData: Array<{ seller: string; valor: number }>;
}

const SellerPerformanceChart: React.FC<SellerPerformanceProps> = ({ sellerChartData }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Desempenho por Vendedor
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-60">
          {sellerChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={sellerChartData} 
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="seller" />
                <YAxis 
                  tickFormatter={(value) => formatCurrency(value).replace('R$', '')}
                />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), "Valor"]}
                />
                <Legend />
                <Bar dataKey="valor" name="Valor Total" fill="#9b87f5" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">Nenhum dado de vendedor disponível</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SellerPerformanceChart;
