
import html2pdf from "html2pdf.js";

export const generateBudgetPDF = (htmlContent: string): void => {
  const opt = {
    margin: 10,
    filename: `orcamento.pdf`,
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
  };

  // Load the consolidated print CSS
  const baseStyles = `
    @page {
      size: A4;
      margin: 1cm;
    }
    
    body {
      font-family: Arial, sans-serif;
      font-size: 12px;
      color: #000;
      background: white;
      margin: 0;
      padding: 20px;
    }

    .company-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8px;
      margin-bottom: 10px;
      border-bottom: 1px solid #e0e0e0;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 18px;
      font-weight: bold;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    
    .company-header h2 {
      margin: 4px 0;
      font-size: 16px;
      font-weight: bold;
      text-transform: uppercase;
    }
    
    .company-header p {
      margin: 0;
      font-size: 11px;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 15px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e0e0e0;
      font-size: 12px;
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
    
    th {
      background-color: #f3f3f3;
      font-weight: bold;
    }
  `;
  
  const modifiedHtmlContent = `
    <html>
      <head>
        <style>
          ${baseStyles}
          ${css}
        </style>
      </head>
      <body>
        <div class="content">
          ${htmlContent}
        </div>
      </body>
    </html>
  `;

  html2pdf().set(opt).from(modifiedHtmlContent).save();
};
