
import { printHtmlDocument } from "@/lib/printHtml";

export const openBudgetPrintWindow = (content: string, css: string): void => {
  printHtmlDocument({
    title: "Imprimir Orçamento",
    styles: css,
    bodyHtml: content,
  });
};
