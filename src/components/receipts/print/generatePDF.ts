
import type { Receipt } from "@/types/receipts";
import html2pdf from "html2pdf.js";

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

  try {
    console.log("generatePDF - Starting PDF generation");
    console.log("generatePDF - Element content length:", elementToPrint.innerHTML.length);
    
    // Clone the node to avoid modifying the original DOM
    const contentClone = elementToPrint.cloneNode(true) as HTMLDivElement;
    
    // Create simplified CSS for PDF generation
    const styles = `
      body {
        font-family: Arial, sans-serif;
        font-size: 12px;
        color: #000;
        background: white;
        margin: 0;
        padding: 20px;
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
    `;

    // Create content for PDF
    const htmlContent = `
      <html>
        <head>
          <style>${styles}</style>
        </head>
        <body>
          <div class="content">
            ${contentClone.innerHTML}
          </div>
        </body>
      </html>
    `;

    // Configure html2pdf with optimal settings
    const opt = {
      margin: 10,
      filename: `recibo_${receipt.id || 'novo'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2,
        useCORS: true,
        letterRendering: true,
        logging: true // Enable logging for debugging
      },
      jsPDF: { 
        unit: 'mm', 
        format: 'a4', 
        orientation: 'portrait',
        compress: true
      }
    };

    console.log("generatePDF - Configuring html2pdf with options:", JSON.stringify(opt));

    // Generate PDF
    html2pdf().set(opt).from(htmlContent)
      .save()
      .then(() => {
        console.log("generatePDF - PDF generation completed successfully");
      })
      .catch((err) => {
        console.error("generatePDF - Error in html2pdf promise:", err);
      });
      
    console.log("generatePDF - html2pdf call initiated");
  } catch (error) {
    console.error("Error during PDF generation:", error);
  }
};
