
/**
 * Function to handle receipt printing
 * @param elementToPrint The element to print (HTMLDivElement)
 */
export const handleReceiptPrint = (elementToPrint: HTMLDivElement) => {
  if (!elementToPrint) {
    console.error("No element to print");
    return;
  }

  try {
    console.log("handleReceiptPrint - Element content length:", elementToPrint.innerHTML.length);
    
    // Clone the node to avoid modifying the original DOM
    const contentClone = elementToPrint.cloneNode(true) as HTMLDivElement;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      console.error("Could not open print window");
      return;
    }

    // Create print layout with 2x2 grid for customer info (matching orders format)
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Impressão de Recibo</title>
        <meta charset="utf-8">
        <style>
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
          
          /* Customer info in 2x2 grid - same as orders */
          .customer-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            grid-template-rows: auto auto;
            gap: 8px 16px;
            margin-bottom: 15px;
            padding-bottom: 8px;
            border-bottom: 1px solid #e0e0e0;
            font-size: 12px;
            width: 100%;
          }
          
          .customer-info div {
            margin-bottom: 0;
            display: block;
            width: 100%;
          }
          
          /* Ensure specific positioning for customer info items */
          .customer-info div:nth-child(1) {
            grid-column: 1;
            grid-row: 1;
          }
          
          .customer-info div:nth-child(2) {
            grid-column: 2;
            grid-row: 1;
          }
          
          .customer-info div:nth-child(3) {
            grid-column: 1;
            grid-row: 2;
          }
          
          .customer-info div:nth-child(4) {
            grid-column: 2;
            grid-row: 2;
          }
          
          .customer-info strong {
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
        </style>
      </head>
      <body>
        <div class="content">
          ${contentClone.innerHTML}
        </div>
        <script>
          // Use setTimeout to ensure content is fully loaded before printing
          setTimeout(() => {
            console.log("Print window - Preparing to print");
            window.print();
            window.addEventListener('afterprint', function() {
              console.log("Print window - After print, closing window");
              window.close();
            });
          }, 500);
        </script>
      </body>
      </html>
    `);

    printWindow.document.close();
    console.log("handleReceiptPrint - Print window created and document closed");
  } catch (error) {
    console.error("Error during print process:", error);
  }
};
