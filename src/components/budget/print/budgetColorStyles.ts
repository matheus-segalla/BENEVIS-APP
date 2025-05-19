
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
      padding: 20px;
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
      margin-bottom: 15px;
      border-bottom: 2px solid #3b82f6;
      padding: 12px;
      background: linear-gradient(to right, #f0f7ff, #e0f2fe, #f0f7ff);
      border-radius: 4px;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: bold;
      color: #1e40af;
    }
    
    .company-header h2 {
      margin: 4px 0;
      font-size: 20px;
      font-weight: bold;
      text-transform: uppercase;
      color: #1e40af;
    }
    
    .company-header p {
      margin: 5px 0;
      font-size: 14px;
      color: #4b5563;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 15px;
      padding: 10px;
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
    }
    
    .customer-info div {
      margin-bottom: 10px;
    }
    
    .customer-info strong {
      display: block;
      margin-bottom: 4px;
      font-weight: bold;
      color: #0f766e;
    }
    
    .address {
      grid-column: span 2;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
      border: 1px solid #d1d5db;
    }
    
    th {
      background-color: #3b82f6;
      color: white;
      font-weight: bold;
      padding: 8px;
      border: 1px solid #2563eb;
      text-align: left;
    }
    
    tr:nth-child(even) {
      background-color: #f1f5f9;
    }
    
    td {
      padding: 8px;
      border: 1px solid #d1d5db;
      text-align: left;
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
      margin-top: 15px;
      padding: 8px;
      border-top: 2px solid #3b82f6;
    }
    
    .observations {
      margin-top: 15px;
      padding: 10px;
      background-color: #fffbeb;
      border: 1px dashed #f59e0b;
      border-radius: 4px;
    }
    
    .observations h3 {
      color: #b45309;
      margin-top: 0;
      margin-bottom: 5px;
      font-size: 14px;
    }
    
    .validity {
      margin-top: 10px;
      font-style: italic;
      font-size: 12px;
      color: #6b7280;
      text-align: right;
    }
    
    .item-observation {
      font-style: italic;
      font-size: 11px;
      color: #666;
      padding-left: 5px;
    }
  `;
};
