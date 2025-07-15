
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
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 15px;
      margin: 0;
      color: #333;
      background-color: white;
      line-height: 1.4;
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
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #f0f9ff 100%);
      border-radius: 6px;
      box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1);
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 26px;
      font-weight: 700;
      color: #1e40af;
      line-height: 1.1;
      letter-spacing: 0.5px;
    }
    
    .company-header h2 {
      margin: 4px 0;
      font-size: 22px;
      font-weight: 600;
      text-transform: uppercase;
      color: #2563eb;
      line-height: 1.1;
      letter-spacing: 1px;
    }
    
    .company-header p {
      margin: 6px 0 0 0;
      font-size: 14px;
      color: #4b5563;
      line-height: 1.3;
      font-weight: 500;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 15px;
      padding: 12px;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    
    .customer-info div {
      margin-bottom: 0;
    }
    
    .customer-info strong {
      display: block;
      margin-bottom: 4px;
      font-weight: 600;
      color: #0f766e;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .customer-info span {
      color: #374151;
      font-weight: 500;
    }
    
    .address {
      grid-column: span 2;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    
    th {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      font-weight: 600;
      padding: 8px 10px;
      border: 1px solid #2563eb;
      text-align: left;
      line-height: 1.2;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    tbody tr:nth-child(even) {
      background-color: #f8fafc;
    }
    
    tbody tr:nth-child(odd) {
      background-color: white;
    }
    
    tbody tr:hover {
      background-color: #f1f5f9;
    }
    
    td {
      padding: 8px 10px;
      border: 1px solid #e2e8f0;
      text-align: left;
      line-height: 1.3;
      font-size: 11px;
      color: #374151;
    }
    
    td.text-center, th.text-center {
      text-align: center;
    }
    
    td.text-right, th.text-right {
      text-align: right;
      font-weight: 500;
    }
    
    .total {
      text-align: right;
      font-weight: 700;
      font-size: 20px;
      color: #1e40af;
      margin-top: 15px;
      padding: 12px;
      border-top: 3px solid #3b82f6;
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      border-radius: 6px;
    }
    
    .observations {
      margin-top: 15px;
      padding: 12px;
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border: 2px dashed #f59e0b;
      border-radius: 6px;
      box-shadow: 0 1px 3px rgba(245, 158, 11, 0.1);
    }
    
    .observations h3 {
      color: #b45309;
      margin-top: 0;
      margin-bottom: 6px;
      font-size: 14px;
      line-height: 1.3;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .observations p {
      color: #92400e;
      margin: 0;
      line-height: 1.4;
    }
    
    .validity {
      margin-top: 12px;
      font-style: italic;
      font-size: 12px;
      color: #6b7280;
      text-align: right;
      line-height: 1.3;
      font-weight: 500;
      padding: 6px;
      background-color: #f9fafb;
      border-radius: 4px;
    }
    
    .item-observation {
      font-style: italic;
      font-size: 10px;
      color: #6b7280;
      padding-left: 8px;
      margin-top: 4px;
      line-height: 1.3;
    }
  `;
};
