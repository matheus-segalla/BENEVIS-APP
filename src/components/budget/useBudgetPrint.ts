
import { useRef } from "react";
import { format } from "date-fns";
import { usePrintSettings } from "@/context/PrintContext";
import { getColorPrintStyles } from "./print/budgetColorStyles";
import { getBWPrintStyles } from "./print/budgetBWStyles";
import { generateBudgetPDF } from "./print/budgetPdfGenerator";
import { openBudgetPrintWindow } from "./print/budgetPrintWindow";

export const useBudgetPrint = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { colorMode } = usePrintSettings();

  const handlePrint = () => {
    if (printRef.current) {
      // Determine which CSS to apply
      const printCss = colorMode === 'color' 
        ? getColorPrintStyles() 
        : getBWPrintStyles();

      openBudgetPrintWindow(printRef.current.innerHTML, printCss);
    }
  };

  const handleDownloadPDF = () => {
    if (printRef.current) {
      // Determine which CSS to apply
      const printCss = colorMode === 'color' 
        ? getColorPrintStyles() 
        : getBWPrintStyles();

      const htmlContent = `
        <html>
          <head>
            <style>
              ${printCss}
            </style>
          </head>
          <body>
            <div class="content">
              ${printRef.current.innerHTML}
            </div>
          </body>
        </html>
      `;

      generateBudgetPDF(htmlContent);
    }
  };

  const formatDate = (date: Date | string): string => {
    return format(
      date instanceof Date ? date :
      date ? new Date(date) : new Date(),
      'dd/MM/yyyy'
    );
  };

  return {
    printRef,
    handlePrint,
    handleDownloadPDF,
    formatDate
  };
};
