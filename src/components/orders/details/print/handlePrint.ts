
/**
 * This file handles the print functionality for orders
 */
import React from "react";
import { createPrintWindow } from "./createPrintWindow";

export const handlePrint = (printRef: React.RefObject<HTMLDivElement>) => {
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
