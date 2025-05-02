
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import SearchBar from "@/components/orders/SearchBar";
import OrdersTable from "@/components/orders/OrdersTable";
import DeleteOrderDialog from "@/components/orders/DeleteOrderDialog";
import EditOrderDialog from "@/components/orders/EditOrderDialog";
import ViewOrderDialog from "@/components/orders/ViewOrderDialog";
import OrderHistoryToggle from "@/components/orders/OrderHistoryToggle";
import { isSameDay } from 'date-fns';

const Orders = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | undefined>();
  const { orders, loadOrders, deleteOrder, filterOrdersByPeriod } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<Order | undefined>();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [activePeriod, setActivePeriod] = useState<'today' | 'recent' | 'all'>('today');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (orders) {
      // Primeiro filtra por período
      const periodFilteredOrders = filterOrdersByPeriod(activePeriod);
      
      // Depois aplica o filtro de busca
      setFilteredOrders(
        periodFilteredOrders.filter(order =>
          order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
  }, [searchTerm, orders, activePeriod]);

  const handleEditOrder = async (order: Order) => {
    try {
      setIsProcessingAction(true);
      // Ensure we're querying only existing columns in the order_items table
      const { data: items, error } = await supabase
        .from('order_items')
        .select('id, product_id, quantity, unit_price, subtotal, observation')
        .eq('order_id', order.id);
      
      if (error) {
        console.error('Erro ao carregar itens do pedido:', error);
        toast.error('Erro ao carregar itens do pedido');
        setIsProcessingAction(false);
        return;
      }
  
      console.log('Itens carregados para edição:', items);
      
      setEditingOrder({
        ...order,
        items: items || [],
      });
  
      setIsDialogOpen(true);
      setIsProcessingAction(false);
    } catch (error) {
      console.error('Erro ao preparar pedido para edição:', error);
      toast.error('Erro inesperado ao preparar o pedido para edição');
      setIsProcessingAction(false);
    }
  };

  const handleViewOrder = (order: Order) => {
    setViewingOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleDeleteOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedOrderId) {
      const success = await deleteOrder(selectedOrderId);
      if (success) {
        toast.success("Pedido excluído com sucesso!");
        setFilteredOrders(prev => prev.filter(order => order.id !== selectedOrderId));
      }
    }
    setIsDeleteDialogOpen(false);
    setSelectedOrderId(null);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingOrder(undefined);
    loadOrders(); // Recarregar a lista de pedidos após salvar
  };

  const handlePeriodChange = (period: 'today' | 'recent' | 'all') => {
    setActivePeriod(period);
  };

  // Separa os pedidos de hoje e os recentes (últimos 3 dias)
  const todayOrders = activePeriod === 'today' ? filteredOrders : [];
  const recentOrders = activePeriod === 'recent' ? filteredOrders : [];
  const allOrders = activePeriod === 'all' ? filteredOrders : [];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <Button
            onClick={() => {
              setEditingOrder(undefined);
              setIsDialogOpen(true);
            }}
            disabled={isProcessingAction}
          >
            Novo Pedido
          </Button>
        </div>

        {/* Barra de busca e seleção de período */}
        <div className="space-y-4">
          <OrderHistoryToggle 
            activePeriod={activePeriod}
            onPeriodChange={handlePeriodChange}
          />
          
          <SearchBar 
            searchTerm={searchTerm} 
            setSearchTerm={setSearchTerm}
            placeholder="Buscar por nome do cliente..."
          />
        </div>

        {/* Lista de pedidos */}
        <div className="space-y-6">
          {activePeriod === 'today' && (
            <OrdersTable 
              orders={todayOrders}
              onViewOrder={handleViewOrder}
              onEditOrder={handleEditOrder}
              onDeleteOrder={handleDeleteOrder}
              isProcessingAction={isProcessingAction}
              title="Pedidos de Hoje"
            />
          )}
          
          {activePeriod === 'recent' && (
            <OrdersTable 
              orders={recentOrders}
              onViewOrder={handleViewOrder}
              onEditOrder={handleEditOrder}
              onDeleteOrder={handleDeleteOrder}
              isProcessingAction={isProcessingAction}
              title="Pedidos dos Últimos 3 Dias"
            />
          )}
          
          {activePeriod === 'all' && (
            <OrdersTable 
              orders={allOrders}
              onViewOrder={handleViewOrder}
              onEditOrder={handleEditOrder}
              onDeleteOrder={handleDeleteOrder}
              isProcessingAction={isProcessingAction}
              title="Histórico Completo de Pedidos"
            />
          )}
        </div>

        {/* Dialog para edição de pedido */}
        <EditOrderDialog 
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          order={editingOrder}
          onSubmitSuccess={handleCloseDialog}
          isProcessingAction={isProcessingAction}
        />

        {/* Dialog para visualização de detalhes do pedido */}
        <ViewOrderDialog 
          isOpen={isViewDialogOpen}
          onOpenChange={setIsViewDialogOpen}
          order={viewingOrder}
        />

        {/* AlertDialog para confirmar exclusão */}
        <DeleteOrderDialog 
          isOpen={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          onConfirmDelete={handleConfirmDelete}
        />
      </div>
    </Layout>
  );
};

export default Orders;
