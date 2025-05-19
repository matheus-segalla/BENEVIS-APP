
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
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
      border-bottom: 1px solid #ccc;
      padding-bottom: 5px;
    }
    
    .company-header h1 {
      margin: 0;
      font-size: 14px;
      font-weight: bold;
    }
    
    .company-header h2 {
      margin: 2px 0;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
    }
    
    .company-header p {
      margin: 0;
      font-size: 10px;
    }
    
    .customer-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;
      margin-bottom: 5px;
      font-size: 10px;
    }
    
    .customer-info div {
      margin-bottom: 3px;
    }
    
    .customer-info strong {
      font-weight: bold;
    }
    
    .address {
      grid-column: span 2;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 5px 0;
    }
    
    th, td {
      padding: 2px 4px;
      border: 1px solid #ccc;
      text-align: left;
      line-height: 1.1;
      font-size: 10px;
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
      font-size: 12px;
      margin-top: 5px;
    }

    .observations {
      margin-top: 5px;
      border-top: 1px solid #ccc;
      padding-top: 3px;
      font-size: 10px;
    }

    .observations h3 {
      margin-top: 0;
      margin-bottom: 2px;
      font-size: 11px;
    }
    
    .validity {
      margin-top: 5px;
      font-style: italic;
      font-size: 10px;
    }
    
    .item-observation {
      font-style: italic;
      font-size: 9px;
      color: #666;
      padding-left: 3px;
    }
  `;
};
