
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
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { supabase } from "@/integrations/supabase/client";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ChartContainer } from "@/components/ui/chart";
import { Calendar, DollarSign, History, User } from "lucide-react";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";

type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const Index = () => {
  const { products, customers, accounts, orders } = useData();
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("overview");
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  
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
  
  // Calculate totals for orders based on date periods
  const dailyOrders = orders.filter(order => 
    new Date(order.order_date) >= dayStart
  );
  
  const weeklyOrders = orders.filter(order => 
    new Date(order.order_date) >= weekStart
  );
  
  const monthlyOrders = orders.filter(order => 
    new Date(order.order_date) >= monthStart
  );

  const dailyOrderMetrics = {
    count: dailyOrders.length,
    value: dailyOrders.reduce((sum, order) => sum + order.total, 0)
  };

  const weeklyOrderMetrics = {
    count: weeklyOrders.length,
    value: weeklyOrders.reduce((sum, order) => sum + order.total, 0)
  };

  const monthlyOrderMetrics = {
    count: monthlyOrders.length,
    value: monthlyOrders.reduce((sum, order) => sum + order.total, 0)
  };

  // Calculate combined totals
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

  // Get time-based report data
  const getReportData = () => {
    switch (reportPeriod) {
      case 'daily':
        return { 
          sales: dailyMetrics, 
          orders: dailyOrderMetrics, 
          combined: dailyMetrics.value + dailyOrderMetrics.value,
          period: 'Hoje'
        };
      case 'weekly':
        return { 
          sales: weeklyMetrics, 
          orders: weeklyOrderMetrics, 
          combined: weeklyMetrics.value + weeklyOrderMetrics.value,
          period: 'Esta semana' 
        };
      case 'monthly':
        return { 
          sales: monthlyMetrics, 
          orders: monthlyOrderMetrics, 
          combined: monthlyMetrics.value + monthlyOrderMetrics.value,
          period: 'Este mês' 
        };
      default:
        return { 
          sales: dailyMetrics, 
          orders: dailyOrderMetrics, 
          combined: dailyMetrics.value + dailyOrderMetrics.value,
          period: 'Hoje' 
        };
    }
  };
  
  const reportData = getReportData();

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

            {/* Report Card for Selected Period */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center">
                  <span>Relatório: {reportData.period}</span>
                  <div className="flex gap-1">
                    <Button 
                      onClick={() => setReportPeriod('daily')} 
                      variant={reportPeriod === 'daily' ? 'default' : 'outline'}
                      size="sm"
                    >
                      Diário
                    </Button>
                    <Button 
                      onClick={() => setReportPeriod('weekly')} 
                      variant={reportPeriod === 'weekly' ? 'default' : 'outline'}
                      size="sm"
                    >
                      Semanal
                    </Button>
                    <Button 
                      onClick={() => setReportPeriod('monthly')} 
                      variant={reportPeriod === 'monthly' ? 'default' : 'outline'}
                      size="sm"
                    >
                      Mensal
                    </Button>
                  </div>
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
                    <p className="text-sm text-muted-foreground">{reportData.sales.count + reportData.orders.count} transações</p>
                  </div>
                </div>
              </CardContent>
            </Card>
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
                <div className="h-60">
                  {sellerChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={sellerChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                    {sales.slice(0, 5).map((sale) => (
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
                {sales.length > 5 && (
                  <div className="mt-4 flex justify-center">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious href="#" />
                        </PaginationItem>
                        <PaginationItem>
                          <PaginationLink href="#" isActive>1</PaginationLink>
                        </PaginationItem>
                        <PaginationItem>
                          <PaginationNext href="#" />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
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

            {/* Daily/Weekly/Monthly Order Report */}
            <Card>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>Pedidos por Período</span>
                  <div className="flex gap-1">
                    <Button 
                      onClick={() => setReportPeriod('daily')} 
                      variant={reportPeriod === 'daily' ? 'default' : 'outline'}
                      size="sm"
                    >
                      Diário
                    </Button>
                    <Button 
                      onClick={() => setReportPeriod('weekly')} 
                      variant={reportPeriod === 'weekly' ? 'default' : 'outline'}
                      size="sm"
                    >
                      Semanal
                    </Button>
                    <Button 
                      onClick={() => setReportPeriod('monthly')} 
                      variant={reportPeriod === 'monthly' ? 'default' : 'outline'}
                      size="sm"
                    >
                      Mensal
                    </Button>
                  </div>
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
                            { name: 'Total', value: Math.max(0, totalOrders.value - reportData.orders.value) }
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
                    {orders.slice(0, 5).map((order) => (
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
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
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
                  </div>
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
