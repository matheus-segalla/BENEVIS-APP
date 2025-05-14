
/**
 * This file handles the print functionality for orders
 */
import React from "react";
import { createPrintWindow } from "./createPrintWindow";

export const handlePrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    // Add consolidated print CSS to the head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/styles/consolidated-print.css';
    link.id = 'consolidated-print-styles';
    
    // Remove any existing style to ensure clean application
    const existingStyle = document.getElementById('consolidated-print-styles');
    if (existingStyle) {
      existingStyle.remove();
    }
    
    // Add the style to document
    document.head.appendChild(link);
    
    // Destacar elementos específicos para impressão
    const discountElements = printRef.current.querySelectorAll('.text-gray-500');
    discountElements.forEach(el => {
      (el as HTMLElement).style.visibility = 'visible';
      (el as HTMLElement).style.display = 'block';
    });
    
    const printWindow = createPrintWindow(printRef.current);
    if (printWindow) {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        
        // Remove the print styles after printing
        const printStyles = document.getElementById('consolidated-print-styles');
        if (printStyles) {
          printStyles.remove();
        }
      }, 300);
    }
  }
};
