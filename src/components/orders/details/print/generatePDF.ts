
/**
 * This file handles PDF generation for orders
 */
import React from "react";

export const generatePDF = async (printRef: React.RefObject<HTMLDivElement>, orderId: string) => {
  if (printRef.current) {
    const { default: html2pdf } = await import("html2pdf.js");
    // Get color mode from local storage or default to 'color'
    const colorMode = localStorage.getItem('print-color-mode') || 'color';
    
    // Base CSS styles
    const baseStyles = `
      body {
        font-family: Arial, sans-serif;
        font-size: 12px;
        color: #000;
        background: white;
        margin: 0;
        padding: 20px;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        margin: 15px 0;
      }

      th, td {
        padding: 2px 4px;
        border: 1px solid #ccc;
        line-height: 1.2;
      }
    `;
    
    // Color-specific styles
    const colorStyles = colorMode === 'color' ? `
      .company-header {
        text-align: center;
        margin-bottom: 15px;
        border-bottom: 2px solid #3b82f6;
        padding-bottom: 12px;
        background: linear-gradient(to right, #f0f7ff, #e0f2fe, #f0f7ff);
        border-radius: 4px;
        padding: 12px;
      }
      
      .company-header h1 {
        color: #1e40af;
      }
      
      th {
        background-color: #3b82f6;
        color: white;
        border: 1px solid #2563eb;
      }
      
      tr:nth-child(even) {
        background-color: #f1f5f9;
      }
      
      .total {
        color: #1e40af;
        border-top: 2px solid #3b82f6;
      }
      
      .text-red-600 {
        color: #dc2626;
      }
      
      .text-green-600 {
        color: #16a34a;
      }
    ` : '';

    const htmlContent = `
      <html>
        <head>
          <style>
            ${baseStyles}
            ${colorStyles}
            
            th.qty-col, td.qty-col {
              width: 60px;
              text-align: center;
            }

            th.price-unit, td.price-unit {
              width: 100px;
              text-align: right;
            }

            th.subtotal, td.subtotal {
              width: 120px;
              text-align: right;
            }

            .money {
              display: flex;
              justify-content: space-between;
              width: 100%;
            }

            .company-header {
              text-align: center;
              border-bottom: 1px solid #ccc;
              padding-bottom: 10px;
              margin-bottom: 10px;
            }

            .company-header h1 {
              font-size: 24px;
              text-transform: uppercase;
              margin: 0;
            }

            .company-header p {
              font-size: 14px;
              margin: 5px 0 0;
            }

            .customer-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
              margin-bottom: 15px;
            }

            .address {
              grid-column: span 2;
            }

            .total {
              text-align: right;
              font-weight: bold;
              font-size: 16px;
              margin-top: 10px;
            }
          </style>
        </head>
        <body>
          <div class="content">
            ${printRef.current.innerHTML}
          </div>
        </body>
      </html>
    `;

    const opt = {
      margin: 10,
      filename: `pedido_${orderId}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    await html2pdf().set(opt).from(htmlContent).save();
  }
};
