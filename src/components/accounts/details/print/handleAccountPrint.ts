
/**
 * This file handles the print functionality for account details
 */
import React from "react";
import { createPrintWindow } from "@/components/orders/details/print/createPrintWindow";

export const handleAccountPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    const printWindow = createPrintWindow(printRef.current);
    if (printWindow) {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 300);
    }
  }
};
