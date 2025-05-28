
import React from "react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList } from "recharts";
import { formatCurrency } from "@/lib/format";

interface SellerCombinedPerformanceProps {
  sellerCombinedChartData: Array<{ 
    seller: string;
    vendas: number;
    pedidos: number;
    recibos: number;
    total: number;
  }>;
  showValues?: boolean;
}

const SellerCombinedPerformanceChart: React.FC<SellerCombinedPerformanceProps> = ({ 
  sellerCombinedChartData, 
  showValues = true 
}) => {
  // Custom label function for showing totals below the bars
  const renderCustomLabel = (props: any) => {
    const { x, y, width, height, payload } = props;
    
    console.log("Label props:", props); // Debug log
    
    if (!showValues || !payload) return null;
    
    // Access the total directly from payload
    const total = payload.total || 0;
    
    console.log("Total found:", total); // Debug log
    
    return (
      <text
        x={x + width / 2}
        y={y + height + 25}
        fill="#dc2626"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
      >
        {formatCurrency(total)}
      </text>
    );
  };

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>Desempenho por Vendedor (Vendas/Pedidos/Recibos)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sellerCombinedChartData}
              margin={{
                top: 20,
                right: 30,
                left: 30,
                bottom: 70,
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
                formatter={(value: number, name: string) => {
                  if (!showValues) return ["XXXX", name === "vendas" ? "Vendas" : name === "pedidos" ? "Pedidos" : "Recibos"];
                  
                  const formattedValue = formatCurrency(value);
                  const displayName = name === "vendas" ? "Vendas" : name === "pedidos" ? "Pedidos" : "Recibos";
                  
                  return [formattedValue, displayName];
                }}
                labelFormatter={(label) => `Vendedor: ${label}`}
                contentStyle={!showValues ? { display: 'none' } : undefined}
              />
              <Legend formatter={(value) => {
                return value === "vendas" ? "Vendas" : value === "pedidos" ? "Pedidos" : "Recibos";
              }} />
              <Bar 
                dataKey="vendas" 
                stackId="a"
                fill={showValues ? "#22c55e" : "#cccccc"} 
                name="vendas" 
              />
              <Bar 
                dataKey="pedidos" 
                stackId="a"
                fill={showValues ? "#3b82f6" : "#dddddd"} 
                name="pedidos" 
              />
              <Bar 
                dataKey="recibos" 
                stackId="a"
                fill={showValues ? "#f97316" : "#eeeeee"} 
                name="recibos" 
              >
                {showValues && (
                  <LabelList 
                    dataKey="total"
                    content={renderCustomLabel} 
                    position="top"
                  />
                )}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default SellerCombinedPerformanceChart;
