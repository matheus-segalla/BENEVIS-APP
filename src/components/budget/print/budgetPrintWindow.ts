
export const openBudgetPrintWindow = (content: string, css: string): void => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>Imprimir Orçamento</title>
        <link rel="stylesheet" href="/src/styles/consolidated-print.css" />
        <style>
          ${css}
        </style>
      </head>
      <body>
        <div class="content">
          ${content}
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
};
