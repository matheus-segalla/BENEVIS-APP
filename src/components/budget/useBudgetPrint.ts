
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
      // Add CSS for print styling
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/src/styles/consolidated-print.css';
      link.id = 'consolidated-print-styles';
      
      // Remove any existing style to ensure clean application
      const existingStyle = document.getElementById('consolidated-print-styles');
      if (existingStyle) {
        existingStyle.remove();
      }
      
      // Add the style to document
      document.head.appendChild(link);
      
      // Determine which CSS to apply
      const printCss = colorMode === 'color' 
        ? getColorPrintStyles() 
        : getBWPrintStyles();

      openBudgetPrintWindow(printRef.current.innerHTML, printCss);
      
      // Clean up
      setTimeout(() => {
        const printStyles = document.getElementById('consolidated-print-styles');
        if (printStyles) {
          printStyles.remove();
        }
      }, 500);
    }
  };

  const handleDownloadPDF = () => {
    if (printRef.current) {
      // Determine which CSS to apply
      const printCss = colorMode === 'color' 
        ? getColorPrintStyles() 
        : getBWPrintStyles();

      generateBudgetPDF(printRef.current.innerHTML);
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
