
import React, { useState, useEffect } from "react";
import { format, subDays, startOfWeek, startOfMonth, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import { Link } from "react-router-dom";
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
import { supabase } from "@/integrations/supabase/client";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ChartContainer } from "@/components/ui/chart";
import { Calendar, DollarSign, History, User } from "lucide-react";

type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

const Index = () => {
  const { products, customers, accounts, orders } = useData();
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("overview");
  
  // Calculate total outstanding balance
  const totalOutstanding = accounts.reduce((total, account) => total + account.balance, 0);

  // Fetch sales data
  useEffect(() => {
    const fetchSales = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("sales")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setSales(data || []);
      } catch (error) {
        console.error("Error fetching sales:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSales();
  }, []);

  // Calculate metrics
  const now = new Date();
  const dayStart = subDays(now, 1);
  const weekStart = startOfWeek(now, { locale: ptBR });
  const monthStart = startOfMonth(now);

  // Filter sales by time periods
  const dailySales = sales.filter(sale => 
    new Date(sale.created_at) >= dayStart
  );
  
  const weeklySales = sales.filter(sale => 
    new Date(sale.created_at) >= weekStart
  );
  
  const monthlySales = sales.filter(sale => 
    new Date(sale.created_at) >= monthStart
  );

  // Calculate totals
  const totalSales = {
    count: sales.length,
    value: sales.reduce((sum, sale) => sum + sale.amount, 0)
  };

  const dailyMetrics = {
    count: dailySales.length,
    value: dailySales.reduce((sum, sale) => sum + sale.amount, 0)
  };

  const weeklyMetrics = {
    count: weeklySales.length,
    value: weeklySales.reduce((sum, sale) => sum + sale.amount, 0)
  };

  const monthlyMetrics = {
    count: monthlySales.length,
    value: monthlySales.reduce((sum, sale) => sum + sale.amount, 0)
  };

  // Calculate totals for orders
  const totalOrders = {
    count: orders.length,
    value: orders.reduce((sum, order) => sum + order.total, 0)
  };

  // Calculate combined total (sales + orders)
  const combinedTotal = totalSales.value + totalOrders.value;

  // Prepare data for seller performance chart
  const sellerPerformance = sales.reduce((acc: Record<string, number>, sale) => {
    acc[sale.seller] = (acc[sale.seller] || 0) + sale.amount;
    return acc;
  }, {});

  const sellerChartData = Object.entries(sellerPerformance).map(([seller, amount]) => ({
    seller: seller.charAt(0).toUpperCase() + seller.slice(1),
    valor: amount
  }));

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Painel de Controle</h1>
          <p className="text-muted-foreground">
            Bem-vindo ao seu sistema de gerenciamento de materiais de construção BENEVIS
          </p>
        </div>

        <Tabs defaultValue="overview" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="sales">Vendas</TabsTrigger>
            <TabsTrigger value="orders">Pedidos</TabsTrigger>
            <TabsTrigger value="combined">Total Geral</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-4 gap-4">
              <Link to="/produtos">
                <Card className="hover:border-construction-300 hover:shadow transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total de Produtos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{products.length}</div>
                  </CardContent>
                </Card>
              </Link>

              <Link to="/clientes">
                <Card className="hover:border-construction-300 hover:shadow transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total de Clientes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{customers.length}</div>
                  </CardContent>
                </Card>
              </Link>

              <Link to="/contas">
                <Card className="hover:border-construction-300 hover:shadow transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Saldo de Contas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{formatCurrency(totalOutstanding)}</div>
                  </CardContent>
                </Card>
              </Link>

              <Link to="/vendas">
                <Card className="hover:border-construction-300 hover:shadow transition-all">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total de Vendas (Mês)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{formatCurrency(monthlyMetrics.value)}</div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="sales" className="space-y-6">
            <div className="grid md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    Vendas (Total)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{formatCurrency(totalSales.value)}</div>
                  <div className="text-sm text-muted-foreground">{totalSales.count} vendas</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Vendas (Hoje)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{formatCurrency(dailyMetrics.value)}</div>
                  <div className="text-sm text-muted-foreground">{dailyMetrics.count} vendas</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Vendas (Semana)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{formatCurrency(weeklyMetrics.value)}</div>
                  <div className="text-sm text-muted-foreground">{weeklyMetrics.count} vendas</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Vendas (Mês)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{formatCurrency(monthlyMetrics.value)}</div>
                  <div className="text-sm text-muted-foreground">{monthlyMetrics.count} vendas</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Desempenho por Vendedor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ChartContainer config={{}}>
                    <BarChart data={sellerChartData}>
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
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Histórico de Vendas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead>Vendedor</TableHead>
                      <TableHead>Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.slice(0, 10).map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell>
                          {format(new Date(sale.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </TableCell>
                        <TableCell className="capitalize">{sale.seller}</TableCell>
                        <TableCell>{formatCurrency(sale.amount)}</TableCell>
                      </TableRow>
                    ))}
                    {sales.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                          Nenhuma venda registrada
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                <div className="mt-4 text-center">
                  <Link to="/vendas" className="text-sm text-primary hover:underline">
                    Ver todas as vendas
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total de Pedidos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{orders.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Valor Total de Pedidos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{formatCurrency(totalOrders.value)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Valor Médio por Pedido
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {orders.length ? formatCurrency(totalOrders.value / orders.length) : formatCurrency(0)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Pedidos Recentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.slice(0, 10).map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>
                          {format(new Date(order.order_date), "dd/MM/yyyy", { locale: ptBR })}
                        </TableCell>
                        <TableCell>{order.customer?.name || "Cliente não especificado"}</TableCell>
                        <TableCell>{formatCurrency(order.total)}</TableCell>
                      </TableRow>
                    ))}
                    {orders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                          Nenhum pedido registrado
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                <div className="mt-4 text-center">
                  <Link to="/pedidos" className="text-sm text-primary hover:underline">
                    Ver todos os pedidos
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="combined" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Total Geral (Vendas + Pedidos)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Vendas</h3>
                    <p className="text-2xl font-bold">{formatCurrency(totalSales.value)}</p>
                    <p className="text-sm text-muted-foreground">{totalSales.count} vendas</p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Pedidos</h3>
                    <p className="text-2xl font-bold">{formatCurrency(totalOrders.value)}</p>
                    <p className="text-sm text-muted-foreground">{totalOrders.count} pedidos</p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-2">Total Combinado</h3>
                    <p className="text-2xl font-bold">{formatCurrency(combinedTotal)}</p>
                    <p className="text-sm text-muted-foreground">{totalSales.count + totalOrders.count} transações</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Distribuição de Receita</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={{}}>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={[
                          { name: 'Vendas', valor: totalSales.value },
                          { name: 'Pedidos', valor: totalOrders.value }
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis tickFormatter={(value) => formatCurrency(value).replace('R$', '')} />
                        <Tooltip formatter={(value: number) => [formatCurrency(value), "Valor"]} />
                        <Legend />
                        <Bar dataKey="valor" name="Valor Total" fill="#33C3F0" />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Estatísticas Gerais</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total de Vendas (Mês)</p>
                      <p className="text-lg font-bold">{formatCurrency(monthlyMetrics.value)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total de Produtos</p>
                      <p className="text-lg font-bold">{products.length}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total de Clientes</p>
                      <p className="text-lg font-bold">{customers.length}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Valor Pendente (Contas)</p>
                      <p className="text-lg font-bold">{formatCurrency(totalOutstanding)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <div className="text-center text-sm text-muted-foreground">
          Sistema de Gerenciamento BENEVIS © 2024
        </div>
      </div>
    </Layout>
  );
};

export default Index;
