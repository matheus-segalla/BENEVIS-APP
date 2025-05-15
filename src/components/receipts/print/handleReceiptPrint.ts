
/**
 * This file handles the print functionality for receipts
 */
import React from "react";
import { generatePDF } from "./generatePDF";

export const handleReceiptPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    // Add consolidated print CSS to the head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/styles/consolidated-print.css';
    link.id = 'receipt-print-styles';
    
    // Remove any existing style to ensure clean application
    const existingStyle = document.getElementById('receipt-print-styles');
    if (existingStyle) {
      existingStyle.remove();
    }
    
    // Add the style to document
    document.head.appendChild(link);
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Impressão de Recibo</title>
            <style>
              @page {
                size: A4;
                margin: 1cm;
              }
              body {
                font-family: Arial, sans-serif;
              }
              .print-content {
                padding: 20px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
              }
              th, td {
                padding: 8px;
                border: 1px solid #ddd;
              }
              th {
                background-color: #f5f5f5;
              }
              tr:nth-child(even) {
                background-color: #f9f9f9;
              }
              .text-center { text-align: center; }
              .text-right { text-align: right; }
              .font-bold { font-weight: bold; }
            </style>
          </head>
          <body>
            ${printRef.current.innerHTML}
          </body>
        </html>
      `);

      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        
        // Remove the print styles after printing
        const printStyles = document.getElementById('receipt-print-styles');
        if (printStyles) {
          printStyles.remove();
        }
      }, 300);
    }
  }
};
