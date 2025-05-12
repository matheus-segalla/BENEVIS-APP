
import { useState, useEffect, useMemo } from "react";
import { useData } from "@/context/DataContext";
import { isSameDay, isSameWeek, startOfWeek } from "date-fns";
import type { Receipt } from "@/types/receipts";

export const useReceiptsPage = () => {
  // Usar a função personalizada useReceipts do contexto de dados
  // Obs: Precisaremos adicionar essa funcionalidade ao DataContext posteriormente
  const { 
    products, 
    loadProducts,
    // Essa linha abaixo será adicionada após criarmos os hooks
    // receipts,
    // loadReceipts,
    // addReceipt,
    // updateReceipt,
    // deleteReceipt,
    // isReceiptsLoading
  } = useData();
  
  // Temporário até integrarmos ao DataContext
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isReceiptsLoading, setIsReceiptsLoading] = useState(false);
  
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'weekly' | 'all'>('today');
  const [isCreateReceiptDialogOpen, setIsCreateReceiptDialogOpen] = useState(false);
  const [isEditReceiptDialogOpen, setIsEditReceiptDialogOpen] = useState(false);
  const [isViewReceiptDialogOpen, setIsViewReceiptDialogOpen] = useState(false);
  const [selectedReceiptId, setSelectedReceiptId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isReceiptHistoryOpen, setIsReceiptHistoryOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  
  // Para Receipt management
  const [editingReceipt, setEditingReceipt] = useState<Receipt | undefined>(undefined);
  const [viewingReceipt, setViewingReceipt] = useState<Receipt | undefined>(undefined);

  // Carregar dados dos recibos quando o componente montar
  // Temporário até integrarmos ao DataContext
  useEffect(() => {
    const fetchReceipts = async () => {
      // Simular carregamento
      setIsReceiptsLoading(true);
      setTimeout(() => {
        setIsReceiptsLoading(false);
      }, 1000);
    };
    
    fetchReceipts();
  }, []);

  // Função de filtragem aprimorada para incluir filtro semanal e por data específica
  const filterReceiptsByPeriod = (period: 'today' | 'weekly' | 'all') => {
    const now = new Date();
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 1 }); // Segunda-feira
    
    let filtered = [...receipts];

    // Primeiro aplicar o filtro de período (today, weekly, all)
    switch (period) {
      case 'today':
        filtered = filtered.filter(receipt => {
          const receiptDate = new Date(receipt.receipt_date);
          return isSameDay(receiptDate, now);
        });
        break;
      case 'weekly':
        filtered = filtered.filter(receipt => {
          const receiptDate = new Date(receipt.receipt_date);
          return isSameWeek(receiptDate, now, { weekStartsOn: 1 });
        });
        break;
      // 'all' não precisa de filtro
    }

    // Depois aplicar o filtro de data específica, se selecionada
    if (selectedDate) {
      filtered = filtered.filter(receipt => {
        const receiptDate = new Date(receipt.receipt_date);
        return isSameDay(receiptDate, selectedDate);
      });
    }

    // Por último, aplicar o filtro de busca textual
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(receipt => 
        (receipt.client_name?.toLowerCase().includes(search) || 
        String(receipt.total).includes(search) ||
        receipt.id.toLowerCase().includes(search))
      );
    }
    
    return filtered;
  };
  
  // Manipulador de mudança de período
  const handlePeriodChange = (period: 'today' | 'weekly' | 'all') => {
    setSelectedPeriod(period);
    // Limpar a data específica quando mudar o período
    if (selectedDate) {
      setSelectedDate(undefined);
    }
  };

  // Manipuladores de gerenciamento de recibos
  const handleEditReceipt = (receipt: Receipt) => {
    setEditingReceipt(receipt);
    setIsEditReceiptDialogOpen(true);
  };

  const handleViewReceipt = (receipt: Receipt) => {
    setViewingReceipt(receipt);
    setIsViewReceiptDialogOpen(true);
  };

  const handleDeleteReceipt = (receiptId: string) => {
    setSelectedReceiptId(receiptId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedReceiptId) {
      setIsProcessingAction(true);
      try {
        // Simulação temporária até termos o hook real
        setTimeout(() => {
          setReceipts(receipts.filter(receipt => receipt.id !== selectedReceiptId));
          setIsDeleteDialogOpen(false);
          setSelectedReceiptId(null);
          setIsProcessingAction(false);
        }, 1000);
      } catch (error) {
        setIsProcessingAction(false);
      }
    }
  };

  const handleCloseDialog = () => {
    setIsCreateReceiptDialogOpen(false);
    setIsEditReceiptDialogOpen(false);
    setIsViewReceiptDialogOpen(false);
    setEditingReceipt(undefined);
    setViewingReceipt(undefined);
  };

  // Calcular recibos filtrados com base no período
  const filteredReceipts = useMemo(() => filterReceiptsByPeriod(selectedPeriod), 
    [selectedPeriod, receipts, searchTerm, selectedDate]);
  const todayReceipts = useMemo(() => filterReceiptsByPeriod('today'), 
    [receipts, searchTerm, selectedDate]);
  const weeklyReceipts = useMemo(() => filterReceiptsByPeriod('weekly'), 
    [receipts, searchTerm, selectedDate]);
  const allReceipts = useMemo(() => filterReceiptsByPeriod('all'), 
    [receipts, searchTerm, selectedDate]);

  return {
    receipts: filteredReceipts,
    allReceipts,
    weeklyReceipts,
    products,
    isLoading: isReceiptsLoading,
    selectedPeriod,
    setSelectedPeriod,
    handlePeriodChange,
    isCreateReceiptDialogOpen,
    setIsCreateReceiptDialogOpen,
    isEditReceiptDialogOpen,
    setIsEditReceiptDialogOpen,
    isViewReceiptDialogOpen,
    setIsViewReceiptDialogOpen,
    selectedReceiptId,
    setSelectedReceiptId,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isReceiptHistoryOpen,
    setIsReceiptHistoryOpen,
    searchTerm,
    setSearchTerm,
    editingReceipt,
    setEditingReceipt,
    viewingReceipt,
    isProcessingAction,
    todayReceipts,
    recentReceipts: weeklyReceipts,
    activePeriod: selectedPeriod,
    selectedDate,
    setSelectedDate,
    handleEditReceipt,
    handleViewReceipt,
    handleDeleteReceipt,
    handleConfirmDelete,
    handleCloseDialog
  };
};
