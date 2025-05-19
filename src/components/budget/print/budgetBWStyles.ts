
export const getBWPrintStyles = () => {
  return `
    @page {
      size: A4;
      margin: 1cm;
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
      margin-bottom: 10px;
      border-bottom: 1px solid #ccc;
      padding-bottom: 10px;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: bold;
    }
    
    .company-header h2 {
      margin: 4px 0;
      font-size: 20px;
      font-weight: bold;
      text-transform: uppercase;
    }
    
    .company-header p {
      margin: 5px 0;
      font-size: 14px;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 15px;
    }
    
    .customer-info div {
      margin-bottom: 10px;
    }
    
    .customer-info strong {
      display: block;
      margin-bottom: 4px;
      font-weight: bold;
    }
    
    .address {
      grid-column: span 2;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    
    th, td {
      padding: 2px 4px;
      border: 1px solid #ccc;
      text-align: left;
      line-height: 1.2;
    }
    
    th {
      background-color: #f3f3f3;
      font-weight: bold;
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
      margin-top: 15px;
      border-top: 1px solid #ccc;
      padding-top: 10px;
    }

    .observations h3 {
      margin-top: 0;
      margin-bottom: 5px;
      font-size: 14px;
    }
    
    .validity {
      margin-top: 10px;
      font-style: italic;
      font-size: 12px;
    }
    
    .item-observation {
      font-style: italic;
      font-size: 11px;
      color: #666;
      padding-left: 5px;
    }
  `;
};
