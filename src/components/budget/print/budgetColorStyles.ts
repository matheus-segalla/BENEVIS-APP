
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
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
      border-bottom: 2px solid #3b82f6;
      padding-bottom: 5px;
      background: linear-gradient(to right, #f0f7ff, #e0f2fe, #f0f7ff);
      border-radius: 4px;
      padding: 5px;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 14px;
      font-weight: bold;
      color: #1e40af;
    }
    
    .company-header h2 {
      margin: 2px 0;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
      color: #1e40af;
    }
    
    .company-header p {
      margin: 0;
      font-size: 10px;
      color: #4b5563;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;
      margin-bottom: 5px;
      padding: 5px;
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      font-size: 10px;
    }
    
    .customer-info div {
      margin-bottom: 3px;
    }
    
    .customer-info strong {
      font-weight: bold;
      color: #0f766e;
    }
    
    .address {
      grid-column: span 2;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 5px 0;
      border: 1px solid #d1d5db;
    }
    
    th {
      background-color: #3b82f6;
      color: white;
      font-weight: bold;
      padding: 2px 4px;
      border: 1px solid #2563eb;
      text-align: left;
      font-size: 10px;
    }
    
    tr:nth-child(even) {
      background-color: #f1f5f9;
    }
    
    td {
      padding: 2px 4px;
      border: 1px solid #d1d5db;
      text-align: left;
      font-size: 10px;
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
      font-size: 12px;
      color: #1e40af;
      margin-top: 5px;
      padding: 2px 4px;
      border-top: 2px solid #3b82f6;
    }
    
    .observations {
      margin-top: 5px;
      padding: 5px;
      background-color: #fffbeb;
      border: 1px dashed #f59e0b;
      border-radius: 4px;
      font-size: 10px;
    }
    
    .observations h3 {
      color: #b45309;
      margin-top: 0;
      margin-bottom: 2px;
      font-size: 11px;
    }
    
    .validity {
      margin-top: 5px;
      font-style: italic;
      font-size: 9px;
      color: #6b7280;
      text-align: right;
    }
    
    .item-observation {
      font-style: italic;
      font-size: 9px;
      color: #666;
      padding-left: 3px;
    }
  `;
};
