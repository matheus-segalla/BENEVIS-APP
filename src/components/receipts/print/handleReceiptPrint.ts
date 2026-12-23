
import { printHtmlDocument } from "@/lib/printHtml";

/**
 * Function to handle receipt printing
 * @param elementToPrint The element to print (HTMLDivElement)
 */
export const handleReceiptPrint = (elementToPrint: HTMLDivElement) => {
  if (!elementToPrint) {
    console.error("No element to print");
    return;
  }

  const contentClone = elementToPrint.cloneNode(true) as HTMLDivElement;

  const styles = `
          @page {
            size: A4;
            margin: 1cm;
          }
          body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #000;
            background: white;
            margin: 0;
            padding: 20px;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            font-size: 11px;
          }
          th, td {
            padding: 6px 8px;
            border: 1px solid #ccc;
            font-size: 11px;
          }
          th {
            background-color: #f3f3f3;
            font-weight: bold;
            text-transform: uppercase;
            text-align: left;
            font-size: 10px;
          }
          .text-right {
            text-align: right;
          }
          .text-center {
            text-align: center;
          }
          .font-bold {
            font-weight: bold;
          }
          .company-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #ccc;
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
          .company-header h1 {
            font-size: 16px;
            font-weight: bold;
            text-transform: uppercase;
            margin: 0;
          }
          .company-header p {
            font-size: 11px;
            color: #666;
            margin: 2px 0 0 0;
          }
          .company-header div:last-child {
            text-align: right;
          }
          .company-header div:last-child p {
            font-size: 11px;
            margin: 1px 0;
          }
          
          /* Customer info grid - guaranteed 2x2 layout */
          .customer-info {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 8px !important;
            margin-bottom: 12px !important;
            font-size: 12px;
          }
          
          .customer-info > div {
            break-inside: avoid !important;
            padding: 2px 0;
          }
          
          .customer-info p {
            margin: 0;
            line-height: 1.4;
          }
          
          .customer-info strong {
            font-weight: 600;
            display: inline-block;
            margin-right: 4px;
          }
          
          /* Customer info table - guaranteed 2x2 layout */
          .customer-info-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
            border: 1px solid #e0e0e0;
            font-size: 12px;
          }
          
          .customer-info-table td {
            padding: 8px 12px;
            border: 1px solid #e0e0e0;
            width: 50%;
            vertical-align: top;
          }
          
          .customer-info-table strong {
            font-weight: 600;
            display: inline-block;
            margin-right: 4px;
          }
          
          .total-section {
            margin-top: 15px;
            text-align: right;
          }
          .subtotal, .discount, .final-total {
            margin: 5px 0;
            font-size: 12px;
          }
          .final-total {
            font-weight: bold;
            font-size: 14px;
            margin-top: 10px;
          }
          
          /* Product observation styles */
          .text-sm.text-gray-500.italic {
            font-size: 10px;
            color: #666;
            font-style: italic;
            margin-top: 2px;
          }
  `;

  printHtmlDocument({
    title: "Impressão de Recibo",
    styles,
    bodyHtml: contentClone.innerHTML,
  });
};
