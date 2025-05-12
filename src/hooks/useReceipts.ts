
import { useMemo } from 'react';
import { isSameDay, subDays, isAfter } from 'date-fns';
import { useLoadReceipts } from './receipts/useLoadReceipts';
import { useAddReceipt } from './receipts/useAddReceipt';
import { useUpdateReceipt } from './receipts/useUpdateReceipt';
import { useDeleteReceipt } from './receipts/useDeleteReceipt';

export const useReceipts = () => {
  const { receipts, setReceipts, loadReceipts, isLoading } = useLoadReceipts();
  const { addReceipt } = useAddReceipt(loadReceipts);
  const { updateReceipt } = useUpdateReceipt(loadReceipts);
  const { deleteReceipt } = useDeleteReceipt(receipts, setReceipts);

  // Função para filtrar recibos por período
  const filterReceiptsByPeriod = (period: 'today' | 'recent' | 'all') => {
    const now = new Date();
    const threeDaysAgo = subDays(now, 3);
    
    switch (period) {
      case 'today':
        return receipts.filter(receipt => {
          const receiptDate = new Date(receipt.receipt_date);
          return isSameDay(receiptDate, now);
        });
      case 'recent':
        return receipts.filter(receipt => {
          const receiptDate = new Date(receipt.receipt_date);
          return isAfter(receiptDate, threeDaysAgo) && !isSameDay(receiptDate, now);
        });
      case 'all':
      default:
        return receipts;
    }
  };

  return { 
    receipts, 
    loadReceipts,
    isLoading, 
    addReceipt, 
    updateReceipt, 
    deleteReceipt,
    filterReceiptsByPeriod
  };
};
