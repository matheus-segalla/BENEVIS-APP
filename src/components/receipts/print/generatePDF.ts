
/**
 * This file handles the PDF generation for receipts
 */
import html2pdf from 'html2pdf.js';

export const generatePDF = (printRef: React.RefObject<HTMLDivElement>, receiptId: string) => {
  if (!printRef.current) return;
  
  const element = printRef.current;
  const options = {
    margin: 10,
    filename: `recibo-${receiptId}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };
  
  html2pdf().from(element).set(options).save();
};
