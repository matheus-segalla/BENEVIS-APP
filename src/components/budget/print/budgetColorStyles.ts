
export const getColorPrintStyles = () => {
  return `
    @page {
      size: A4;
      margin: 1cm;
    }

    @media print {
      body {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
    
    body {
      font-family: Arial, sans-serif;
      padding: 15px;
      margin: 0;
      color: black;
      background-color: white;
    }
    
    .content {
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
    }
    
    .company-header {
      text-align: center;
      margin-bottom: 8px;
      border-bottom: 2px solid #3b82f6;
      padding: 8px;
      background: linear-gradient(to right, #f0f7ff, #e0f2fe, #f0f7ff);
      border-radius: 4px;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: bold;
      color: #1e40af;
      line-height: 1.1;
    }
    
    .company-header h2 {
      margin: 2px 0;
      font-size: 20px;
      font-weight: bold;
      text-transform: uppercase;
      color: #1e40af;
      line-height: 1.1;
    }
    
    .company-header p {
      margin: 3px 0;
      font-size: 14px;
      color: #4b5563;
      line-height: 1.2;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 10px;
      padding: 6px;
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
    }
    
    .customer-info div {
      margin-bottom: 6px;
    }
    
    .customer-info strong {
      display: block;
      margin-bottom: 2px;
      font-weight: bold;
      color: #0f766e;
    }
    
    .address {
      grid-column: span 2;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0;
      border: 1px solid #d1d5db;
    }
    
    th {
      background-color: #3b82f6;
      color: white;
      font-weight: bold;
      padding: 4px 6px;
      border: 1px solid #2563eb;
      text-align: left;
      line-height: 1.1;
      font-size: 12px;
    }
    
    tr:nth-child(even) {
      background-color: #f1f5f9;
    }
    
    td {
      padding: 4px 6px;
      border: 1px solid #d1d5db;
      text-align: left;
      line-height: 1.2;
      font-size: 11px;
    }
    
    td.text-center, th.text-center {
      text-align: center;
    }
    
    td.text-right, th.text-right {
      text-align: right;
    }
    
    .total {
      text-align: right;
      font-weight: bold;
      font-size: 18px;
      color: #1e40af;
      margin-top: 10px;
      padding: 6px;
      border-top: 2px solid #3b82f6;
    }
    
    .observations {
      margin-top: 10px;
      padding: 6px;
      background-color: #fffbeb;
      border: 1px dashed #f59e0b;
      border-radius: 4px;
    }
    
    .observations h3 {
      color: #b45309;
      margin-top: 0;
      margin-bottom: 3px;
      font-size: 14px;
      line-height: 1.2;
    }
    
    .validity {
      margin-top: 8px;
      font-style: italic;
      font-size: 12px;
      color: #6b7280;
      text-align: right;
      line-height: 1.2;
    }
    
    .item-observation {
      font-style: italic;
      font-size: 10px;
      color: #666;
      padding-left: 5px;
    }
  `;
};
