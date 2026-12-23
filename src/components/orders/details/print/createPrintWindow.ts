
import { toast } from "sonner";

/**
 * This file handles the creation of a print window for document printing
 */

export const createPrintWindow = (content: HTMLDivElement | null) => {
  if (!content) return null;
  
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    toast.error("Pop-up de impressão bloqueado pelo navegador. Permita pop-ups para imprimir.");
    return null;
  }

  printWindow.document.write(`
    <html>
      <head>
        <title>Impressão</title>
        <style>
          @page {
            size: A4;
            margin: 1cm;
          }

          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            }

            /* Oculta cabeçalho, rodapé, URL e data */
            @page {
              margin: 1cm;
            }

            html, body {
              margin: 0;
              padding: 0;
              height: auto;
              overflow: visible;
            }

            /* Remove elementos padrões do navegador */
            body::before, body::after {
              display: none !important;
            }
          }

          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            padding: 15px;
            margin: 0;
            color: #333;
            background-color: white;
            line-height: 1.4;
          }

          .content {
            width: 100%;
            max-width: 21cm; /* A4 width */
            margin: 0 auto;
          }
          
          /* Company header */
          .company-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 8px;
            margin-bottom: 10px;
            border-bottom: 1px solid #e0e0e0;
          }
          
          .company-header h1 {
            margin: 0;
            font-size: 18px;
            font-weight: bold;
            letter-spacing: 0.5px;
            text-transform: uppercase;
          }
          
          .company-header p {
            margin: 0;
            font-size: 11px;
          }
          
          /* Customer info */
          .customer-info {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
            margin-bottom: 15px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e0e0e0;
            font-size: 12px;
          }
          
          .customer-info div {
            margin-bottom: 4px;
          }
          
          .customer-info strong {
            font-weight: 600;
            display: inline-block;
            margin-right: 4px;
          }
          
          .address {
            grid-column: span 2;
          }
          
          /* Table styles */
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 12px 0;
            font-size: 11px;
          }
          
          th {
            background-color: #f6f6f6;
            color: #333;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 10px;
            letter-spacing: 0.5px;
            padding: 6px 8px;
            border: 1px solid #ddd;
            text-align: left;
          }
          
          td {
            padding: 6px 8px;
            border: 1px solid #ddd;
            text-align: left;
            vertical-align: middle;
          }
          
          tbody tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          
          /* Utilities */
          .text-center {
            text-align: center;
          }
          
          .text-right {
            text-align: right;
          }
          
          .text-green-600 {
            color: #059669;
            font-weight: 600;
          }
          
          .text-red-600 {
            color: #dc2626;
            font-weight: 600;
          }
          
          .font-bold {
            font-weight: 600;
          }
          
          .underline {
            text-decoration: underline;
            font-weight: 600;
          }
        </style>
      </head>
      <body>
        <div class="content">
          ${content.innerHTML}
        </div>
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  
  return printWindow;
};
