import { useRef } from "react";
import html2pdf from "html2pdf.js";
import { format } from "date-fns";
import { usePrintSettings } from "@/context/PrintContext";

export const useBudgetPrint = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { colorMode } = usePrintSettings();

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      // Determine which CSS to apply
      const printCss = colorMode === 'color' 
        ? getCssForColorPrinting() 
        : getCssForBWPrinting();

      printWindow.document.write(`
        <html>
          <head>
            <title>Imprimir Orçamento</title>
            <style>
              ${printCss}
            </style>
          </head>
          <body>
            <div class="content">
              ${printRef.current.innerHTML}
            </div>
          </body>
        </html>
      `);

      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 300);
    }
  };

  const handleDownloadPDF = () => {
    if (printRef.current) {
      // Determine which CSS to apply
      const printCss = colorMode === 'color' 
        ? getCssForColorPrinting() 
        : getCssForBWPrinting();

      const htmlContent = `
        <html>
          <head>
            <style>
              ${printCss}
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
        filename: `orcamento.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };

      html2pdf().set(opt).from(htmlContent).save();
    }
  };

  const formatDate = (date: Date | string): string => {
    return format(
      date instanceof Date ? date :
      date ? new Date(date) : new Date(),
      'dd/MM/yyyy'
    );
  };

  // CSS para impressão colorida
  const getCssForColorPrinting = () => {
    return `
      @page {
        size: A4;
        margin: 1cm;
      }

      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
      
      body {
        font-family: Arial, sans-serif;
        padding: 20px;
        margin: 0;
        color: black;
        background-color: white;
      }
      
      .content {
        width: 100%;
        max-width: 800px;
        margin: 0 auto;
      }
      
      .company-header {
        text-align: center;
        margin-bottom: 15px;
        border-bottom: 2px solid #3b82f6;
        padding: 12px;
        background: linear-gradient(to right, #f0f7ff, #e0f2fe, #f0f7ff);
        border-radius: 4px;
      }
      
      .company-header h1 {
        margin: 0;
        font-size: 24px;
        font-weight: bold;
        color: #1e40af;
      }
      
      .company-header h2 {
        margin: 4px 0;
        font-size: 20px;
        font-weight: bold;
        text-transform: uppercase;
        color: #1e40af;
      }
      
      .company-header p {
        margin: 5px 0;
        font-size: 14px;
        color: #4b5563;
      }
      
      .customer-info {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 15px;
        padding: 10px;
        background-color: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 4px;
      }
      
      .customer-info div {
        margin-bottom: 10px;
      }
      
      .customer-info strong {
        display: block;
        margin-bottom: 4px;
        font-weight: bold;
        color: #0f766e;
      }
      
      .address {
        grid-column: span 2;
      }
      
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 15px 0;
        border: 1px solid #d1d5db;
      }
      
      th {
        background-color: #3b82f6;
        color: white;
        font-weight: bold;
        padding: 8px;
        border: 1px solid #2563eb;
        text-align: left;
      }
      
      tr:nth-child(even) {
        background-color: #f1f5f9;
      }
      
      td {
        padding: 8px;
        border: 1px solid #d1d5db;
        text-align: left;
      }
      
      td.text-center, th.text-center {
        text-align: center;
      }
      
      td.text-right, th.text-right {
        text-align: right;
      }
      
      .total {
        text-align: right;
        font-weight: bold;
        font-size: 18px;
        color: #1e40af;
        margin-top: 15px;
        padding: 8px;
        border-top: 2px solid #3b82f6;
      }
      
      .observations {
        margin-top: 15px;
        padding: 10px;
        background-color: #fffbeb;
        border: 1px dashed #f59e0b;
        border-radius: 4px;
      }
      
      .observations h3 {
        color: #b45309;
        margin-top: 0;
        margin-bottom: 5px;
        font-size: 14px;
      }
      
      .validity {
        margin-top: 10px;
        font-style: italic;
        font-size: 12px;
        color: #6b7280;
        text-align: right;
      }
      
      .item-observation {
        font-style: italic;
        font-size: 11px;
        color: #666;
        padding-left: 5px;
      }
    `;
  };

  // CSS para impressão em preto e branco
  const getCssForBWPrinting = () => {
    return `
      @page {
        size: A4;
        margin: 1cm;
      }
      
      body {
        font-family: Arial, sans-serif;
        padding: 20px;
        margin: 0;
        color: black;
        background-color: white;
      }
      
      .content {
        width: 100%;
        max-width: 800px;
        margin: 0 auto;
      }
      
      .company-header {
        text-align: center;
        margin-bottom: 10px;
        border-bottom: 1px solid #ccc;
        padding-bottom: 10px;
      }
      
      .company-header h1 {
        margin: 0;
        font-size: 24px;
        font-weight: bold;
      }
      
      .company-header h2 {
        margin: 4px 0;
        font-size: 20px;
        font-weight: bold;
        text-transform: uppercase;
      }
      
      .company-header p {
        margin: 5px 0;
        font-size: 14px;
      }
      
      .customer-info {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 15px;
      }
      
      .customer-info div {
        margin-bottom: 10px;
      }
      
      .customer-info strong {
        display: block;
        margin-bottom: 4px;
        font-weight: bold;
      }
      
      .address {
        grid-column: span 2;
      }
      
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 15px 0;
      }
      
      th, td {
        padding: 2px 4px;
        border: 1px solid #ccc;
        text-align: left;
        line-height: 1.2;
      }
      
      th {
        background-color: #f3f3f3;
        font-weight: bold;
      }
      
      td.text-center, th.text-center {
        text-align: center;
      }
      
      td.text-right, th.text-right {
        text-align: right;
      }
      
      .total {
        text-align: right;
        font-weight: bold;
        font-size: 16px;
        margin-top: 10px;
      }

      .observations {
        margin-top: 15px;
        border-top: 1px solid #ccc;
        padding-top: 10px;
      }

      .observations h3 {
        margin-top: 0;
        margin-bottom: 5px;
        font-size: 14px;
      }
      
      .validity {
        margin-top: 10px;
        font-style: italic;
        font-size: 12px;
      }
      
      .item-observation {
        font-style: italic;
        font-size: 11px;
        color: #666;
        padding-left: 5px;
      }
    `;
  };

  return {
    printRef,
    handlePrint,
    handleDownloadPDF,
    formatDate
  };
};
