
import React from "react";
import { BASE_PRINT_STYLES, printHtmlDocument } from "@/lib/printHtml";

export const handleHistoryPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (!printRef.current) {
    console.error("Referência de impressão de histórico não encontrada");
    return;
  }

  printHtmlDocument({
    title: "Histórico de Conta - BENEVIS",
    styles: BASE_PRINT_STYLES,
    bodyHtml: printRef.current.innerHTML,
  });
};
