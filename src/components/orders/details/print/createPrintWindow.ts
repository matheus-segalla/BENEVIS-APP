
/**
 * This file handles the creation of a print window for order printing
 */

export const createPrintWindow = (content: HTMLDivElement | null) => {
  if (!content) return null;
  
  const printWindow = window.open('', '_blank');
  if (!printWindow) return null;

  printWindow.document.write(`
    <html>
      <head>
        <title>Imprimir Pedido</title>
        <style>
          @page {
            size: A4;
            margin: 1cm;
          }

          @media print {
            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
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
            th, td {
padding: 2px 4px;
border: 1px solid #ccc;
text-align: left;
line-height: 1.2;
font-size: 12px;
}

th.qty-col, td.qty-col {
width: 60px;
text-align: center;
}

th.price-unit, td.price-unit {
width: 100px;
}

.money {
display: flex;
justify-content: space-between;
width: 100%;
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
