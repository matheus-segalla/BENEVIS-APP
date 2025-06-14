
export const getBWPrintStyles = () => {
  return `
    @page {
      size: A4;
      margin: 1cm;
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
      border-bottom: 1px solid #ccc;
      padding-bottom: 6px;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: bold;
      line-height: 1.1;
    }
    
    .company-header h2 {
      margin: 2px 0;
      font-size: 20px;
      font-weight: bold;
      text-transform: uppercase;
      line-height: 1.1;
    }
    
    .company-header p {
      margin: 3px 0;
      font-size: 14px;
      line-height: 1.2;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 10px;
    }
    
    .customer-info div {
      margin-bottom: 6px;
    }
    
    .customer-info strong {
      display: block;
      margin-bottom: 2px;
      font-weight: bold;
    }
    
    .address {
      grid-column: span 2;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0;
    }
    
    th, td {
      padding: 4px 6px;
      border: 1px solid #ccc;
      text-align: left;
      line-height: 1.2;
    }
    
    th {
      background-color: #f3f3f3;
      font-weight: bold;
      font-size: 12px;
    }

    td {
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
      font-size: 16px;
      margin-top: 10px;
    }

    .observations {
      margin-top: 10px;
      border-top: 1px solid #ccc;
      padding-top: 6px;
    }

    .observations h3 {
      margin-top: 0;
      margin-bottom: 3px;
      font-size: 14px;
      line-height: 1.2;
    }
    
    .validity {
      margin-top: 8px;
      font-style: italic;
      font-size: 12px;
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
