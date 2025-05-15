
import React from "react";
import html2pdf from "html2pdf.js";
import type { Receipt } from "@/types/receipts";

/**
 * Function to generate a PDF from a receipt
 * @param elementToPrint The element to print (HTMLDivElement)
 * @param receipt The receipt data
 */
export const generatePDF = (elementToPrint: HTMLDivElement, receipt: Receipt) => {
  if (!elementToPrint) {
    console.error("No element to generate PDF from");
    return;
  }

  // Base CSS styles for simple clean layout like the image
  const styles = `
    body {
      font-family: Arial, sans-serif;
      font-size: 12px;
      color: #000;
      background: white;
      margin: 0;
      padding: 20px;
    }

    h1 {
      font-size: 16px;
      text-transform: uppercase;
      margin: 0 0 4px 0;
      font-weight: bold;
    }

    p {
      margin: 4px 0;
    }

    .company-header {
      text-align: center;
      margin-bottom: 10px;
      border-bottom: 1px solid #ccc;
      padding-bottom: 10px;
    }

    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 15px;
    }

    .customer-info div {
      margin-bottom: 5px;
    }

    .customer-info strong {
      font-weight: bold;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }

    th, td {
      padding: 4px 8px;
      border: 1px solid #ccc;
      font-size: 11px;
    }

    th {
      background-color: #f3f3f3;
      font-weight: bold;
      text-transform: uppercase;
      text-align: left;
    }

    .text-right {
      text-align: right;
    }

    .total {
      text-align: right;
      font-weight: bold;
      font-size: 14px;
      margin-top: 10px;
    }

    .footer {
      margin-top: 30px;
      font-size: 9px;
      color: #666;
      text-align: center;
    }
  `;

  const htmlContent = `
    <html>
      <head>
        <style>${styles}</style>
      </head>
      <body>
        <div class="content">
          ${elementToPrint.innerHTML}
        </div>
      </body>
    </html>
  `;

  const opt = {
    margin: 10,
    filename: `recibo_${receipt.id}.pdf`,
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  html2pdf().set(opt).from(htmlContent).save();
};
