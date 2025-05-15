
/**
 * This file handles the printing functionality for receipts
 */
import React from "react";

export const handleReceiptPrint = (printRef: HTMLDivElement) => {
  if (!printRef) {
    console.error("No element to print from");
    return;
  }

  // Create a new window for printing
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (!printWindow) {
    console.error("Could not open print window");
    return;
  }

  // Get basic print styles
  const styles = `
    @media print {
      body {
        font-family: Arial, sans-serif;
        font-size: 12pt;
        line-height: 1.4;
      }
      
      table {
        width: 100%;
        border-collapse: collapse;
      }
      
      th, td {
        border: 1px solid #ddd;
        padding: 8px;
      }
      
      th {
        background-color: #f2f2f2;
      }
    }
  `;

  // Write the print content to the new window
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Recibo</title>
        <style>${styles}</style>
      </head>
      <body>
        ${printRef.innerHTML}
      </body>
    </html>
  `);

  printWindow.document.close();

  // Wait for content to load then print
  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }, 250);
};
