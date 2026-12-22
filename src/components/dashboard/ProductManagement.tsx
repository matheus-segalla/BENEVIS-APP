
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Package, TrendingUp, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, Label } from "recharts";

interface ProductManagementProps {
  dashboardData: any;
  showValues: boolean;
}

const ProductManagement: React.FC<ProductManagementProps> = ({
  dashboardData,
  showValues
}) => {
  const { products, topProducts, lowStockProducts, productsByCategory } = dashboardData;

  // Enhanced color palette with more vibrant colors
  const COLORS = [
    '#8B5CF6', // Vivid Purple
    '#0EA5E9', // Ocean Blue
    '#F97316', // Bright Orange
    '#D946EF', // Magenta Pink
    '#1EAEDB', // Bright Blue
    '#ea384c'  // Red
  ];

  const RADIAN = Math.PI / 180;
  
  // Custom label renderer that shows category name and percentage
  const renderCustomizedLabel = ({ 
    cx, cy, midAngle, innerRadius, outerRadius, percent, index, name 
  }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    // Only show labels for segments that are large enough (>5%)
    if (percent < 0.05) return null;
    
    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor="middle" 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };
  
  // Custom tooltip formatter
  const customTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded-md shadow-lg">
          <p className="font-medium text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">{`${data.count} produtos (${(data.percent * 100).toFixed(1)}%)`}</p>
        </div>
      );
    }
    return null;
  };

  // Calculate percentages for pie chart
  const totalProducts = productsByCategory.reduce((sum, category) => sum + category.count, 0);
  const chartData = productsByCategory.map(category => ({
    ...category,
    percent: category.count / totalProducts
  }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Gestão de Produtos</h2>
        <Link to="/produtos">
          <Button variant="outline">
            <Package className="h-4 w-4 mr-2" />
            Ver Todos os Produtos
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Produtos Cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex flex-col items-center justify-center p-6 bg-primary/10 rounded-lg">
              <Package className="h-8 w-8 mb-2 text-primary" />
              <span className="text-3xl font-bold">{products.length}</span>
              <span className="text-muted-foreground text-sm">produtos no catálogo</span>
            </div>
            
            <div className="md:col-span-2 h-60"> {/* Increased height for better visibility */}
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={30} // Added innerRadius to create a donut chart
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="name"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    paddingAngle={2} // Small gap between segments
                  >
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                        stroke="none" // Remove the stroke for cleaner look
                      />
                    ))}
                    <Label
                      position="center"
                      content={({ viewBox }) => {
                        const { cx, cy } = viewBox as { cx: number; cy: number };
                        return (
                          <text 
                            x={cx} 
                            y={cy} 
                            textAnchor="middle" 
                            dominantBaseline="central"
                            className="font-medium text-xs"
                          >
                            Categorias
                          </text>
                        );
                      }}
                    />
                  </Pie>
                  <Tooltip content={customTooltip} />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center" 
                    formatter={(value, entry, index) => {
                      return (
                        <span className="text-xs font-medium">
                          {value} ({chartData[index]?.count})
                        </span>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-green-500" />
              Top 5 Produtos Mais Vendidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length > 0 ? (
              <div className="space-y-4">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left font-medium text-muted-foreground text-sm">Produto</th>
                      <th className="text-right font-medium text-muted-foreground text-sm">Qtd.</th>
                      <th className="text-right font-medium text-muted-foreground text-sm">
                        {showValues ? "Valor" : ""}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((product) => (
                      <tr key={product.id} className="border-b">
                        <td className="py-2">{product.name}</td>
                        <td className="py-2 text-right">{product.quantity}</td>
                        <td className="py-2 text-right">
                          {showValues ? formatCurrency(product.total) : (
                            <span className="blur-sm select-none">R$ XXXX,XX</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Não há dados de vendas de produtos disponíveis
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-amber-500" />
              Produtos com Estoque Baixo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockProducts.length > 0 ? (
              <div className="space-y-4">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left font-medium text-muted-foreground text-sm">Produto</th>
                      <th className="text-right font-medium text-muted-foreground text-sm">
                        {showValues ? "Preço" : ""}
                      </th>
                      <th className="text-right font-medium text-muted-foreground text-sm">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.map((product) => (
                      <tr key={product.id} className="border-b">
                        <td className="py-2">{product.name}</td>
                        <td className="py-2 text-right">
                          {showValues ? formatCurrency(product.price) : (
                            <span className="blur-sm select-none">R$ XXXX,XX</span>
                          )}
                        </td>
                        <td className="py-2 text-right text-amber-600">Estoque baixo</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                Controle de estoque ainda não habilitado no catálogo
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProductManagement;
