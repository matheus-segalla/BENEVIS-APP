
export const generateBudgetPDF = async (htmlContent: string): Promise<void> => {
  const { default: html2pdf } = await import("html2pdf.js");

  const opt = {
    margin: 10,
    filename: `orcamento.pdf`,
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
  };

  await html2pdf().set(opt).from(htmlContent).save();
};
