
import { useState, useEffect, useMemo } from "react";
import { useData } from "@/context/DataContext";
import { isSameDay, isSameWeek, startOfWeek, startOfMonth, endOfMonth } from "date-fns";
import type { Order } from "@/types/orders";
import type { StandardPeriod } from "@/components/shared/StandardPeriodFilter";

export const useOrdersPage = () => {
  const { 
    orders, 
    customers, 
    products, 
    loadOrders, 
    isOrdersLoading, 
    deleteOrder 
  } = useData();
  
  const [selectedPeriod, setSelectedPeriod] = useState<StandardPeriod>('day');
  const [isCreateOrderDialogOpen, setIsCreateOrderDialogOpen] = useState(false);
  const [isEditOrderDialogOpen, setIsEditOrderDialogOpen] = useState(false);
  const [isViewOrderDialogOpen, setIsViewOrderDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  
  // Para Order management
  const [editingOrder, setEditingOrder] = useState<Order | undefined>(undefined);
  const [viewingOrder, setViewingOrder] = useState<Order | undefined>(undefined);

  // Carregar dados dos pedidos quando o componente montar
  useEffect(() => {
    const fetchOrders = async () => {
      await loadOrders();
    };
    
    fetchOrders();
  }, []);

  // Função de filtragem aprimorada para incluir filtro mensal e por data específica
  const filterOrdersByPeriod = (period: StandardPeriod) => {
    const now = new Date();
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 1 }); // Segunda-feira
    
    let filtered = [...orders];

    // Primeiro aplicar o filtro de período (day, week, month, all)
    switch (period) {
      case 'day':
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.order_date);
          return isSameDay(orderDate, now);
        });
        break;
      case 'week':
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.order_date);
          return isSameWeek(orderDate, now, { weekStartsOn: 1 });
        });
        break;
      case 'month':
        filtered = filtered.filter(order => {
          const orderDate = new Date(order.order_date);
          return orderDate >= startOfMonth(now) && orderDate <= endOfMonth(now);
        });
        break;
      // 'all' não precisa de filtro
    }

    // Depois aplicar o filtro de data específica, se selecionada
    if (selectedDate) {
      filtered = filtered.filter(order => {
        const orderDate = new Date(order.order_date);
        return isSameDay(orderDate, selectedDate);
      });
    }

    // Por último, aplicar o filtro de busca textual
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        // Corrigindo o acesso ao nome do cliente usando a estrutura correta do tipo Order
        (order.customer?.name?.toLowerCase().includes(search) || 
        String(order.total).includes(search) ||
        order.id.toLowerCase().includes(search))
      );
    }
    
    return filtered;
  };
  
  // Manipulador de mudança de período
  const handlePeriodChange = (period: StandardPeriod) => {
    setSelectedPeriod(period);
    // Limpar a data específica quando mudar o período
    if (selectedDate) {
      setSelectedDate(undefined);
    }
  };

  // Manipuladores de gerenciamento de pedidos
  const handleEditOrder = (order: Order) => {
    setEditingOrder(order);
    setIsEditOrderDialogOpen(true);
  };

  const handleViewOrder = (order: Order) => {
    setViewingOrder(order);
    setIsViewOrderDialogOpen(true);
  };

  const handleDeleteOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedOrderId) {
      setIsProcessingAction(true);
      try {
        const success = await deleteOrder(selectedOrderId);
        if (success) {
          setIsDeleteDialogOpen(false);
          setSelectedOrderId(null);
        }
      } finally {
        setIsProcessingAction(false);
      }
    }
  };

  const handleCloseDialog = () => {
    setIsCreateOrderDialogOpen(false);
    setIsEditOrderDialogOpen(false);
    setIsViewOrderDialogOpen(false);
    setEditingOrder(undefined);
    setViewingOrder(undefined);
  };

  // Calcular pedidos filtrados com base no período
  const filteredOrders = useMemo(() => filterOrdersByPeriod(selectedPeriod), 
    [selectedPeriod, orders, searchTerm, selectedDate]);
  const todayOrders = useMemo(() => filterOrdersByPeriod('day'), 
    [orders, searchTerm, selectedDate]);
  const weeklyOrders = useMemo(() => filterOrdersByPeriod('week'), 
    [orders, searchTerm, selectedDate]);
  const allOrders = useMemo(() => filterOrdersByPeriod('all'), 
    [orders, searchTerm, selectedDate]);

  return {
    orders: filteredOrders,
    allOrders,
    weeklyOrders,
    customers,
    products,
    isLoading: isOrdersLoading,
    selectedPeriod,
    setSelectedPeriod,
    handlePeriodChange,
    isCreateOrderDialogOpen,
    setIsCreateOrderDialogOpen,
    isEditOrderDialogOpen,
    setIsEditOrderDialogOpen,
    isViewOrderDialogOpen,
    setIsViewOrderDialogOpen,
    selectedOrderId,
    setSelectedOrderId,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isOrderHistoryOpen,
    setIsOrderHistoryOpen,
    searchTerm,
    setSearchTerm,
    editingOrder,
    setEditingOrder,
    viewingOrder,
    isProcessingAction,
    todayOrders,
    recentOrders: weeklyOrders, // Renomeado para compatibilidade com componentes existentes
    activePeriod: selectedPeriod,
    selectedDate,
    setSelectedDate,
    handleEditOrder,
    handleViewOrder,
    handleDeleteOrder,
    handleConfirmDelete,
    handleCloseDialog,
    loadOrders // Exposing loadOrders for refresh functionality
  };
};
