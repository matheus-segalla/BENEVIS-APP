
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

    // Create a simplified print layout with essential styles only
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
          .customer-info {
            margin-bottom: 15px;
          }
          .customer-info .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
          }
          .customer-info p {
            font-size: 11px;
            margin: 0;
          }
          .total {
            text-align: right;
            font-weight: bold;
            margin-top: 10px;
          }
          .total-section {
            margin-top: 15px;
            text-align: right;
          }
          .signature-area {
            margin-top: 30px;
            text-align: center;
          }
          .signature-line {
            margin-top: 40px;
            width: 70%;
            margin-left: auto;
            margin-right: auto;
          }
          .signature-line hr {
            border-top: 1px solid #000;
          }
          .observation {
            margin-top: 20px;
            margin-bottom: 20px;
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
