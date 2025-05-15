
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

  // Get styles from the current document
  const styles = Array.from(document.styleSheets)
    .map(styleSheet => {
      try {
        return Array.from(styleSheet.cssRules)
          .map(rule => rule.cssText)
          .join('\n');
      } catch (e) {
        // Skip external stylesheets that might cause CORS issues
        return '';
      }
    })
    .filter(Boolean)
    .join('\n');

  // Clone the element content
  const contentToClone = elementToPrint.cloneNode(true) as HTMLElement;
  
  // Set print-specific styles
  contentToClone.style.width = '210mm';  // A4 width
  contentToClone.style.padding = '10mm';
  contentToClone.style.margin = '0 auto';

  // Create print window content
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Impressão de Recibo</title>
      <style>
        ${styles}
        @page {
          size: A4;
          margin: 0;
        }
        body {
          margin: 0;
          font-family: Arial, sans-serif;
        }
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      ${contentToClone.outerHTML}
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
