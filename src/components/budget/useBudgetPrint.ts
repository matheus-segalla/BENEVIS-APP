
import { useRef } from "react";
import { format } from "date-fns";
import { usePrintSettings } from "@/context/PrintContext";
import { getColorPrintStyles } from "./print/budgetColorStyles";
import { getBWPrintStyles } from "./print/budgetBWStyles";
import { generateBudgetPDF } from "./print/budgetPdfGenerator";
import { openBudgetPrintWindow } from "./print/budgetPrintWindow";
import { toast } from "@/hooks/use-toast";

export const useBudgetPrint = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { colorMode } = usePrintSettings();

  const handlePrint = () => {
    if (printRef.current) {
      try {
        // Determine which CSS to apply
        const printCss = colorMode === 'color' 
          ? getColorPrintStyles() 
          : getBWPrintStyles();

        openBudgetPrintWindow(printRef.current.innerHTML, printCss);
        
        toast({
          title: "Impressão iniciada",
          description: "A janela de impressão foi aberta."
        });
      } catch (error) {
        console.error("Erro ao imprimir:", error);
        toast({
          variant: "destructive",
          title: "Erro ao imprimir",
          description: "Não foi possível abrir a janela de impressão."
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Erro ao imprimir",
        description: "Conteúdo para impressão não encontrado."
      });
    }
  };

  const handleDownloadPDF = () => {
    if (printRef.current) {
      try {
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
        
        toast({
          title: "PDF gerado",
          description: "O download do PDF foi iniciado."
        });
      } catch (error) {
        console.error("Erro ao gerar PDF:", error);
        toast({
          variant: "destructive",
          title: "Erro ao gerar PDF",
          description: "Não foi possível gerar o arquivo PDF."
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Erro ao gerar PDF",
        description: "Conteúdo para o PDF não encontrado."
      });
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
