
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Package, TrendingUp, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface ProductManagementProps {
  dashboardData: any;
  showValues: boolean;
}

const ProductManagement: React.FC<ProductManagementProps> = ({
  dashboardData,
  showValues
}) => {
  const { products, topProducts, lowStockProducts, productsByCategory } = dashboardData;

  // Colors for pie chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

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
            
            <div className="md:col-span-2 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={productsByCategory}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="name"
                    label={(entry) => entry.name}
                  >
                    {productsByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: any, entry: any) => {
                      return [`${value} produto(s)`, entry.payload.name];
                    }}
                  />
                  <Legend />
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
                Não há produtos com estoque baixo
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProductManagement;
