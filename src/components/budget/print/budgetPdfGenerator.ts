
import html2pdf from "html2pdf.js";

export const generateBudgetPDF = (htmlContent: string): void => {
  const opt = {
    margin: 10,
    filename: `orcamento.pdf`,
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
  };

  html2pdf().set(opt).from(htmlContent).save();
};
