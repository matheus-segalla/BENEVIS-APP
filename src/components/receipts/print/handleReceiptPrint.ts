
/**
 * Function to handle receipt printing
 * @param elementToPrint The element to print (HTMLDivElement)
 */
export const handleReceiptPrint = (elementToPrint: HTMLDivElement) => {
  if (!elementToPrint) {
    console.error("No element to print");
    return;
  }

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
          text-align: center;
          margin-bottom: 15px;
          border-bottom: 1px solid #ccc;
          padding-bottom: 10px;
        }
        .customer-info {
          margin-bottom: 15px;
        }
        .total {
          text-align: right;
          font-weight: bold;
          margin-top: 10px;
        }
      </style>
    </head>
    <body>
      <div class="content">
        ${elementToPrint.innerHTML}
      </div>
      <script>
        setTimeout(() => {
          window.print();
          window.addEventListener('afterprint', function() {
            window.close();
          });
        }, 500);
      </script>
    </body>
    </html>
  `);

  printWindow.document.close();
};
