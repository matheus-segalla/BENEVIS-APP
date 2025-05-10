
/**
 * This file handles the print functionality for account details
 */
import React from "react";
import { createPrintWindow } from "@/components/orders/details/print/createPrintWindow";

export const handleAccountPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    console.log("Referência de impressão encontrada, preparando para imprimir");
    
    // Add both print CSS files to the head
    const enhancedStyles = document.createElement('link');
    enhancedStyles.rel = 'stylesheet';
    enhancedStyles.href = '/src/styles/enhanced-print.css';
    enhancedStyles.id = 'enhanced-print-styles';
    
    const accountStyles = document.createElement('link');
    accountStyles.rel = 'stylesheet';
    accountStyles.href = '/src/styles/account-print.css';
    accountStyles.id = 'account-print-styles';
    
    if (!document.getElementById('enhanced-print-styles')) {
      document.head.appendChild(enhancedStyles);
    }
    
    if (!document.getElementById('account-print-styles')) {
      document.head.appendChild(accountStyles);
    }
    
    const printWindow = createPrintWindow(printRef.current);
    if (printWindow) {
      console.log("Janela de impressão criada, iniciando impressão");
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        
        // Remove the print styles after printing
        const enhancedStylesElem = document.getElementById('enhanced-print-styles');
        const accountStylesElem = document.getElementById('account-print-styles');
        
        if (enhancedStylesElem) {
          enhancedStylesElem.remove();
        }
        
        if (accountStylesElem) {
          accountStylesElem.remove();
        }
        
        console.log("Impressão concluída");
      }, 500);
    } else {
      console.error("Falha ao criar janela de impressão");
    }
  } else {
    console.error("Referência de impressão não encontrada em handleAccountPrint");
  }
};
