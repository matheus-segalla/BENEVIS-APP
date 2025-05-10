
/**
 * This file handles the print functionality for account details
 */
import React from "react";
import { createPrintWindow } from "@/components/orders/details/print/createPrintWindow";

export const handleAccountPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    console.log("Referência de impressão encontrada, preparando para imprimir");
    
    // Add consolidated print stylesheet
    const printStyles = document.createElement('link');
    printStyles.rel = 'stylesheet';
    printStyles.href = '/src/styles/consolidated-print.css';
    printStyles.id = 'consolidated-print-styles';
    
    if (!document.getElementById('consolidated-print-styles')) {
      document.head.appendChild(printStyles);
    }
    
    const printWindow = createPrintWindow(printRef.current);
    if (printWindow) {
      console.log("Janela de impressão criada, iniciando impressão");
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        
        // Remove the print styles after printing
        const stylesElem = document.getElementById('consolidated-print-styles');
        if (stylesElem) {
          stylesElem.remove();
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
