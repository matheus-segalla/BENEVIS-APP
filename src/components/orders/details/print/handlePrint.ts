
/**
 * This file handles the print functionality for orders
 */
import React from "react";
import { createPrintWindow } from "./createPrintWindow";

export const handlePrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    // Get color mode from local storage or default to 'color'
    const colorMode = localStorage.getItem('print-color-mode') || 'color';
    
    // Add appropriate print CSS to the head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = colorMode === 'color' 
      ? '/src/styles/color-print.css' 
      : '/src/styles/enhanced-print.css';
    link.id = 'print-styles';
    
    // Remove any existing style to ensure clean application
    const existingStyle = document.getElementById('print-styles');
    if (existingStyle) {
      existingStyle.remove();
    }
    
    // Add the style to document
    document.head.appendChild(link);
    
    // Add class to print ref for styling
    const printElement = printRef.current;
    printElement.classList.add(`print-mode-${colorMode}`);
    
    const printWindow = createPrintWindow(printRef.current);
    if (printWindow) {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        
        // Remove the print styles after printing
        const printStyles = document.getElementById('print-styles');
        if (printStyles) {
          printStyles.remove();
        }
        
        // Remove the mode class
        printElement.classList.remove(`print-mode-${colorMode}`);
      }, 300);
    }
  }
};
