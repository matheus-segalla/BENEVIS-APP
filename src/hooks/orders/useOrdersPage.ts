
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";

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

  // Load orders data when component mounts
  useEffect(() => {
    const fetchOrders = async () => {
      await loadOrders();
    };
    
    fetchOrders();
  }, []);

  const filteredOrders = filterOrdersByPeriod(selectedPeriod);
  
  return {
    orders: filteredOrders,
    allOrders: orders,
    customers,
    products,
    isLoading: isOrdersLoading,
    selectedPeriod,
    setSelectedPeriod,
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
    setIsOrderHistoryOpen
  };
};
