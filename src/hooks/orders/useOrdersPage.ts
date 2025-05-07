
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
  
  // For Order management
  const [editingOrder, setEditingOrder] = useState<Order | undefined>(undefined);
  const [viewingOrder, setViewingOrder] = useState<Order | undefined>(undefined);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  // Load orders data when component mounts
  useEffect(() => {
    const fetchOrders = async () => {
      await loadOrders();
    };
    
    fetchOrders();
  }, []);

  const filteredOrders = filterOrdersByPeriod(selectedPeriod);
  
  // Period change handler
  const handlePeriodChange = (period: 'today' | 'recent' | 'all') => {
    setSelectedPeriod(period);
  };

  // Order management handlers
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
    // The actual delete logic would be handled in the dialog component
    setIsDeleteDialogOpen(false);
  };

  const handleCloseDialog = () => {
    setIsCreateOrderDialogOpen(false);
    setIsEditOrderDialogOpen(false);
    setIsViewOrderDialogOpen(false);
    setEditingOrder(undefined);
    setViewingOrder(undefined);
  };

  // Calculate filtered orders based on period
  const todayOrders = filterOrdersByPeriod('today');
  const recentOrders = filterOrdersByPeriod('recent');
  const allOrders = orders;

  return {
    orders: filteredOrders,
    allOrders: orders,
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
    allOrders,
    activePeriod: selectedPeriod,
    handleEditOrder,
    handleViewOrder,
    handleDeleteOrder,
    handleConfirmDelete,
    handleCloseDialog
  };
};
