
/**
 * This file handles PDF generation for orders
 */
import React from "react";
import html2pdf from "html2pdf.js";

export const generatePDF = (printRef: React.RefObject<HTMLDivElement>, orderId: string) => {
  if (printRef.current) {
    const htmlContent = `
      <html>
        <head>
          <style>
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

    html2pdf().set(opt).from(htmlContent).save();
  }
};
