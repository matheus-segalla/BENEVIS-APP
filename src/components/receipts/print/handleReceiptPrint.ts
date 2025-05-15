
import React from "react";
import { createPrintWindow } from "@/components/orders/details/print/createPrintWindow";
import type { Receipt } from "@/types/receipts";
import { generatePDF } from "./generatePDF";

export const handleReceiptPrint = (
  printRef: React.RefObject<HTMLDivElement>,
  receipt: Receipt,
  action: "print" | "pdf" = "print"
) => {
  if (printRef.current) {
    if (action === "pdf") {
      // Generate PDF using the updated function
      generatePDF(printRef, receipt);
      return;
    }

    // For direct printing, use the print window
    const printWindow = createPrintWindow(printRef.current);
    
    if (printWindow) {
      setTimeout(() => {
        printWindow.print();
        setTimeout(() => printWindow.close(), 500);
      }, 300);
    }
  }
};
