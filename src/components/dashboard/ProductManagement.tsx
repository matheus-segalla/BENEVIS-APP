
import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Package, TrendingUp, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, Label } from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";

interface ProductManagementProps {
  dashboardData: any;
  showValues: boolean;
}

const COLORS = [
  "#8B5CF6",
  "#0EA5E9",
  "#F97316",
  "#D946EF",
  "#1EAEDB",
  "#ea384c",
];

const RADIAN = Math.PI / 180;

const renderCustomizedLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percent,
}: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (!percent || percent < 0.05) return null;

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

const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 border rounded-lg shadow-lg">
        <p className="font-medium text-gray-900">{data.name}</p>
        <p className="text-sm text-gray-600 tabular-nums">
          {`${data.count} produtos (${((data.percent || 0) * 100).toFixed(1)}%)`}
        </p>
      </div>
    );
  }
  return null;
};

const ProductManagement: React.FC<ProductManagementProps> = ({
  dashboardData,
  showValues
}) => {
  const isMobile = useIsMobile();
  const { products = [], topProducts = [], lowStockProducts = [], productsByCategory = [] } = dashboardData;

  const chartData = useMemo(() => {
    const totalProducts = productsByCategory.reduce((sum: number, category: any) => sum + category.count, 0);
    if (totalProducts <= 0) return [];
    return productsByCategory.map((category: any) => ({
      ...category,
      percent: category.count / totalProducts,
    }));
  }, [productsByCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <h2 className="text-xl sm:text-2xl font-semibold">Gestão de Produtos</h2>
        <Link to="/produtos" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto">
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
            <div className="flex flex-col items-center justify-center p-5 bg-primary/10 rounded-xl">
              <Package className="h-8 w-8 mb-2 text-primary" />
              <span className="text-3xl font-bold tabular-nums">{products.length}</span>
              <span className="text-muted-foreground text-sm">produtos no catálogo</span>
            </div>
            
            <div className="md:col-span-2 h-72 sm:h-64">
              {chartData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                  Nenhuma categoria registrada.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="45%"
                      outerRadius={isMobile ? 68 : 80}
                      innerRadius={isMobile ? 26 : 30}
                      fill="#8884d8"
                      dataKey="count"
                      nameKey="name"
                      labelLine={false}
                      label={renderCustomizedLabel}
                      paddingAngle={2}
                      isAnimationActive={!isMobile}
                    >
                      {chartData.map((_: any, index: number) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS[index % COLORS.length]} 
                          stroke="none"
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
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend 
                      layout="horizontal" 
                      verticalAlign="bottom" 
                      align="center" 
                      formatter={(value, _entry, index) => (
                        <span className="text-xs font-medium">
                          {value} ({chartData[index]?.count ?? 0})
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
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
              <div className="overflow-x-auto scroll-touch">
                <table className="w-full min-w-[280px] text-sm">
                  <thead>
                    <tr>
                      <th className="text-left font-medium text-muted-foreground pb-2">Produto</th>
                      <th className="text-right font-medium text-muted-foreground pb-2">Qtd.</th>
                      <th className="text-right font-medium text-muted-foreground pb-2">
                        {showValues ? "Valor" : ""}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((product: any) => (
                      <tr key={product.id} className="border-b last:border-b-0">
                        <td className="py-2 pr-2">{product.name}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{product.quantity}</td>
                        <td className="py-2 pl-2 text-right tabular-nums whitespace-nowrap">
                          {showValues ? formatCurrency(product.total) : (
                            <span className="select-none text-muted-foreground">R$ •••••</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-sm text-muted-foreground">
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
              <div className="overflow-x-auto scroll-touch">
                <table className="w-full min-w-[280px] text-sm">
                  <thead>
                    <tr>
                      <th className="text-left font-medium text-muted-foreground pb-2">Produto</th>
                      <th className="text-right font-medium text-muted-foreground pb-2">
                        {showValues ? "Preço" : ""}
                      </th>
                      <th className="text-right font-medium text-muted-foreground pb-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.map((product: any) => (
                      <tr key={product.id} className="border-b last:border-b-0">
                        <td className="py-2 pr-2">{product.name}</td>
                        <td className="py-2 px-2 text-right tabular-nums whitespace-nowrap">
                          {showValues ? formatCurrency(product.price) : (
                            <span className="select-none text-muted-foreground">R$ •••••</span>
                          )}
                        </td>
                        <td className="py-2 pl-2 text-right text-amber-600 whitespace-nowrap">Estoque baixo</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-sm text-muted-foreground">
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
