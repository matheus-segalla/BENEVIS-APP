import { useState, useEffect } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order } from "@/types/orders";
import { useData } from "@/context/DataContext";

export function useOrdersPage() {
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
      // First filter by period
      const periodFilteredOrders = filterOrdersByPeriod(activePeriod);
      
      // Then apply search filter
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
      
      // Check if the observation column exists before trying to select it
      const { data: columnInfo, error: columnCheckError } = await supabase
        .from('order_items')
        .select('observation')
        .limit(0);
        
      // If there's an error indicating the column doesn't exist, we'll query without it
      const hasObservationColumn = !columnCheckError;
      
      // Query based on column existence
      let query = supabase
        .from('order_items')
        .select('id, product_id, quantity, unit_price, subtotal');
        
      // Only include observation in the query if it exists
      if (hasObservationColumn) {
        query = supabase
          .from('order_items')
          .select('id, product_id, quantity, unit_price, subtotal, observation');
      }
      
      // Execute the query
      const { data: items, error } = await query.eq('order_id', order.id);
      
      if (error) {
        console.error('Erro ao carregar itens do pedido:', error);
        toast.error('Erro ao carregar itens do pedido');
        setIsProcessingAction(false);
        return;
      }
  
      console.log('Itens carregados para edição:', items);
      
      // Ensure items is an array and handle the observation property safely
      const orderItems = Array.isArray(items) ? items.map(item => {
        // Create a base object with required properties
        const result = {
          id: item.id,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          subtotal: item.subtotal,
        };

        // Safely add observation if it exists as a property in the item
        if (item && typeof item === 'object' && 'observation' in item) {
          // Use type assertion to tell TypeScript this property exists
          return { ...result, observation: (item as any).observation };
        }
        
        // Otherwise return with undefined observation
        return { ...result, observation: undefined };
      }) : [];
      
      setEditingOrder({
        ...order,
        items: orderItems,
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
    loadOrders(); // Reload orders after saving
  };

  const handlePeriodChange = (period: 'today' | 'recent' | 'all') => {
    setActivePeriod(period);
  };

  // Separate orders by period
  const todayOrders = activePeriod === 'today' ? filteredOrders : [];
  const recentOrders = activePeriod === 'recent' ? filteredOrders : [];
  const allOrders = activePeriod === 'all' ? filteredOrders : [];

  return {
    isDialogOpen,
    setIsDialogOpen,
    editingOrder,
    setEditingOrder,
    searchTerm,
    setSearchTerm,
    activePeriod,
    handlePeriodChange,
    todayOrders,
    recentOrders,
    allOrders,
    isViewDialogOpen,
    setIsViewDialogOpen,
    viewingOrder,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isProcessingAction,
    handleEditOrder,
    handleViewOrder,
    handleDeleteOrder,
    handleConfirmDelete,
    handleCloseDialog
  };
}
