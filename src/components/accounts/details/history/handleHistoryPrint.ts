
/**
 * This file handles the print functionality for account history items
 */
import React from "react";
import { createPrintWindow } from "@/components/orders/details/print/createPrintWindow";

export const handleHistoryPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    console.log("Referência de impressão de histórico encontrada");
    
    // Add enhanced print CSS to the head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/styles/enhanced-print.css';
    link.id = 'enhanced-print-styles';
    
    if (!document.getElementById('enhanced-print-styles')) {
      document.head.appendChild(link);
    }
    
    const printWindow = createPrintWindow(printRef.current);
    if (printWindow) {
      console.log("Janela de impressão de histórico criada");
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        
        // Remove the enhanced print styles after printing
        const enhancedStyles = document.getElementById('enhanced-print-styles');
        if (enhancedStyles) {
          enhancedStyles.remove();
        }
        console.log("Impressão de histórico concluída");
      }, 500);
    } else {
      console.error("Falha ao criar janela de impressão de histórico");
    }
  } else {
    console.error("Referência de impressão de histórico não encontrada");
  }
};
