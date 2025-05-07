
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";

export const useOrdersPage = () => {
  const { 
    orders, 
    customers, 
    products, 
    loadOrders, 
    isOrdersLoading, 
    filterOrdersByPeriod 
  } = useData();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'recent' | 'all'>('today');
  const [isCreateOrderDialogOpen, setIsCreateOrderDialogOpen] = useState(false);
  const [isEditOrderDialogOpen, setIsEditOrderDialogOpen] = useState(false);
  const [isViewOrderDialogOpen, setIsViewOrderDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Para Order management
  const [editingOrder, setEditingOrder] = useState<Order | undefined>(undefined);
  const [viewingOrder, setViewingOrder] = useState<Order | undefined>(undefined);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  // Carregar dados dos pedidos quando o componente montar
  useEffect(() => {
    const fetchOrders = async () => {
      await loadOrders();
    };
    
    fetchOrders();
  }, []);

  const filteredOrders = filterOrdersByPeriod(selectedPeriod);
  
  // Manipulador de mudança de período
  const handlePeriodChange = (period: 'today' | 'recent' | 'all') => {
    setSelectedPeriod(period);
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
    // A lógica de exclusão real seria manipulada no componente de diálogo
    setIsDeleteDialogOpen(false);
  };

  const handleCloseDialog = () => {
    setIsCreateOrderDialogOpen(false);
    setIsEditOrderDialogOpen(false);
    setIsViewOrderDialogOpen(false);
    setEditingOrder(undefined);
    setViewingOrder(undefined);
  };

  // Calcular pedidos filtrados com base no período
  const todayOrders = filterOrdersByPeriod('today');
  const recentOrders = filterOrdersByPeriod('recent');
  const allOrders = orders;

  return {
    orders: filteredOrders,
    allOrders,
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
    recentOrders,
    // Removida a propriedade duplicada allOrders aqui
    activePeriod: selectedPeriod,
    handleEditOrder,
    handleViewOrder,
    handleDeleteOrder,
    handleConfirmDelete,
    handleCloseDialog
  };
};
