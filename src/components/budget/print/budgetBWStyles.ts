
export const getBWPrintStyles = () => {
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
      border-bottom: 2px solid #333;
      padding: 12px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 26px;
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: 0.5px;
    }
    
    .company-header h2 {
      margin: 4px 0;
      font-size: 22px;
      font-weight: 600;
      text-transform: uppercase;
      line-height: 1.1;
      letter-spacing: 1px;
    }
    
    .company-header p {
      margin: 6px 0 0 0;
      font-size: 14px;
      line-height: 1.3;
      font-weight: 500;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 15px;
      padding: 12px;
      background-color: #f8f8f8;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
    
    .customer-info div {
      margin-bottom: 0;
    }
    
    .customer-info strong {
      display: block;
      margin-bottom: 4px;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .customer-info span {
      font-weight: 500;
    }
    
    .address {
      grid-column: span 2;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid #ddd;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
      border: 1px solid #333;
      border-radius: 4px;
      overflow: hidden;
    }
    
    th {
      background-color: #e0e0e0;
      font-weight: 600;
      padding: 8px 10px;
      border: 1px solid #999;
      text-align: left;
      line-height: 1.2;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    tbody tr:nth-child(even) {
      background-color: #f5f5f5;
    }
    
    tbody tr:nth-child(odd) {
      background-color: white;
    }

    td {
      padding: 8px 10px;
      border: 1px solid #ddd;
      text-align: left;
      line-height: 1.3;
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
      font-weight: 700;
      font-size: 18px;
      margin-top: 15px;
      padding: 12px;
      border-top: 3px solid #333;
      background-color: #f0f0f0;
      border-radius: 4px;
    }

    .observations {
      margin-top: 15px;
      padding: 12px;
      background-color: #f8f8f8;
      border: 2px dashed #666;
      border-radius: 4px;
    }

    .observations h3 {
      margin-top: 0;
      margin-bottom: 6px;
      font-size: 14px;
      line-height: 1.3;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .observations p {
      margin: 0;
      line-height: 1.4;
    }
    
    .validity {
      margin-top: 12px;
      font-style: italic;
      font-size: 12px;
      line-height: 1.3;
      font-weight: 500;
      text-align: right;
      padding: 6px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }
    
    .item-observation {
      font-style: italic;
      font-size: 10px;
      color: #666;
      padding-left: 8px;
      margin-top: 4px;
      line-height: 1.3;
    }
  `;
};
