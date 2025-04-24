
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

// Definindo os tipos para os dados que virão do Supabase
type OrderFromSupabase = {
  id: string;
  date: string;
  total: number;
  customer_id: string | null;
  customers: {
    name: string | null;
  } | null;
};

type Order = {
  id: string;
  date: string;
  total: number;
  customerName: string | null;
};

// Função para buscar pedidos do Supabase
const fetchOrders = async (): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id,
      date,
      total,
      customer_id,
      customers (
        name
      )
    `)
    .order('date', { ascending: false });

  if (error) {
    console.error("Erro ao buscar pedidos:", error);
    throw error;
  }

  return (data || []).map((order: OrderFromSupabase) => ({
    id: order.id,
    date: order.date,
    total: order.total,
    customerName: order.customers?.name || "Cliente Avulso",
  }));
};

const OrdersList = () => {
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['orders'],
    queryFn: fetchOrders,
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex justify-center items-center py-10">
          <Loader2 className="h-10 w-10 text-construction-500 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6 text-center">
          <p className="text-red-500">Erro ao carregar pedidos</p>
          <p className="text-muted-foreground">Tente novamente mais tarde</p>
        </CardContent>
      </Card>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center">
          <p className="text-muted-foreground">Nenhum pedido encontrado.</p>
          <p className="text-muted-foreground">Clique em "Novo Pedido" para criar um pedido.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pedidos ({orders.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    {new Date(order.date).toLocaleDateString("pt-BR")}
                  </TableCell>
                  <TableCell>
                    {order.customerName || "Cliente Avulso"}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(order.total)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrdersList;
