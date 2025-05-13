
import React from "react";
import { createPrintWindow } from "../../orders/details/print/createPrintWindow";
import { toast } from "@/components/ui/sonner";
import type { Receipt } from "@/types/receipts";

/**
 * Função que gerencia a impressão de recibos
 */
export const handleReceiptPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (printRef.current) {
    // Adiciona o CSS de impressão consolidado ao head
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/styles/consolidated-print.css';
    link.id = 'receipt-print-styles';
    
    // Remove qualquer estilo existente para garantir aplicação limpa
    const existingStyle = document.getElementById('receipt-print-styles');
    if (existingStyle) {
      existingStyle.remove();
    }
    
    // Adiciona o estilo ao documento
    document.head.appendChild(link);
    
    // Cria a janela de impressão
    const printWindow = createPrintWindow(printRef.current);
    
    if (printWindow) {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
        
        // Remove os estilos de impressão após a impressão
        const printStyles = document.getElementById('receipt-print-styles');
        if (printStyles) {
          printStyles.remove();
        }
        
        toast.success("Recibo enviado para impressão");
      }, 300);
    } else {
      toast.error("Não foi possível abrir a janela de impressão");
    }
  } else {
    toast.error("Elemento de impressão não encontrado");
  }
};

/**
 * Gera um arquivo PDF a partir do recibo
 */
export const generateReceiptPDF = (printRef: React.RefObject<HTMLDivElement>, receipt: Receipt) => {
  if (!printRef.current) {
    toast.error("Conteúdo do recibo não encontrado");
    return;
  }
  
  import("html2pdf.js").then((html2pdfModule) => {
    const html2pdf = html2pdfModule.default;
    
    // Obtém o modo de cor do localStorage ou padrão para colorido
    const colorMode = localStorage.getItem('print-color-mode') || 'color';
    
    // Estilos CSS base
    const baseStyles = `
      body {
        font-family: Arial, sans-serif;
        font-size: 12px;
        color: #000;
        background: white;
        margin: 0;
        padding: 20px;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        margin: 15px 0;
      }

      th, td {
        padding: 2px 4px;
        border: 1px solid #ccc;
        line-height: 1.2;
      }
    `;
    
    // Estilos específicos para o modo de cor
    const colorStyles = colorMode === 'color' ? `
      .company-header {
        text-align: center;
        margin-bottom: 15px;
        border-bottom: 2px solid #f97316;
        padding-bottom: 12px;
        background: linear-gradient(to right, #fff8f1, #ffefd8, #fff8f1);
        border-radius: 4px;
        padding: 12px;
      }
      
      .company-header h1 {
        color: #c44208;
      }
      
      th {
        background-color: #f97316;
        color: white;
        border: 1px solid #ef5c0a;
      }
      
      tr:nth-child(even) {
        background-color: #fff8f1;
      }
      
      .total {
        color: #c44208;
        border-top: 2px solid #f97316;
      }
    ` : '';

    const htmlContent = `
      <html>
        <head>
          <style>
            ${baseStyles}
            ${colorStyles}
          </style>
        </head>
        <body>
          <div class="content">
            ${printRef.current.innerHTML}
          </div>
        </body>
      </html>
    `;

    const opt = {
      margin: 10,
      filename: `recibo_${receipt.id.substring(0, 8)}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    html2pdf().set(opt).from(htmlContent).save();
    toast.success("PDF gerado com sucesso!");
  }).catch(error => {
    console.error("Erro ao gerar PDF:", error);
    toast.error("Erro ao gerar PDF do recibo");
  });
};
