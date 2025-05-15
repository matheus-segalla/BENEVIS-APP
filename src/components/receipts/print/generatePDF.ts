
/**
 * This file handles PDF generation for receipts
 */
import React from "react";
import html2pdf from "html2pdf.js";
import { Receipt } from "@/types/receipts";

export const generatePDF = (printRef: React.RefObject<HTMLDivElement>, receipt: Receipt) => {
  if (printRef.current) {
    const receiptId = receipt.id || "recibo";
    
    const opt = {
      margin: 10,
      filename: `recibo_${receiptId}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };
    
    const content = printRef.current;
    
    html2pdf().from(content).set(opt).save();
  }
};
