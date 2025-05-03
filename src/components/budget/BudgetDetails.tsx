
import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import html2pdf from "html2pdf.js";
import type { Budget } from "@/types/budget";
import { useData } from "@/context/DataContext";
import { Printer, FileText } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import BudgetActionButtons from "./BudgetActionButtons";

interface BudgetDetailsProps {
  budget: Budget;
  onClose: () => void;
}

const BudgetDetails: React.FC<BudgetDetailsProps> = ({ budget, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      printWindow.document.write(`
        <html>
          <head>
            <title>Imprimir Orçamento</title>
            <style>
              @page {
                size: A4;
                margin: 1cm;
              }
  
              @media print {
                body {
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
  
                /* Oculta cabeçalho, rodapé, URL e data */
                @page {
                  margin: 1cm;
                }
  
                html, body {
                  margin: 0;
                  padding: 0;
                  height: auto;
                  overflow: visible;
                }
  
                /* Remove elementos padrões do navegador */
                body::before, body::after {
                  display: none !important;
                }
              }
              
              th, td {
                padding: 2px 4px;
                border: 1px solid #ccc;
                text-align: left;
                line-height: 1.2;
                font-size: 12px;
              }

              th.qty-col, td.qty-col {
                width: 60px;
                text-align: center;
              }

              th.price-unit, td.price-unit {
                width: 100px;
              }

              .money {
                display: flex;
                justify-content: space-between;
                width: 100%;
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
            </style>
          </head>
          <body>
            <div class="content">
              ${printRef.current.innerHTML}
            </div>
          </body>
        </html>
      `);

      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 300);
    }
  };

  const handleDownloadPDF = () => {
    if (printRef.current) {
      const htmlContent = `
        <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                font-size: 12px;
                color: #000;
                background: white;
                margin: 0;
                padding: 20px;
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
  
              th.qty-col, td.qty-col {
                width: 60px;
                text-align: center;
              }
  
              th.price-unit, td.price-unit {
                width: 100px;
                text-align: right;
              }
  
              th.subtotal, td.subtotal {
                width: 120px;
                text-align: right;
              }
  
              .money {
                display: flex;
                justify-content: space-between;
                width: 100%;
              }
  
              .company-header {
                text-align: center;
                border-bottom: 1px solid #ccc;
                padding-bottom: 10px;
                margin-bottom: 10px;
              }
  
              .company-header h1 {
                font-size: 24px;
                text-transform: uppercase;
                margin: 0;
              }
  
              .company-header p {
                font-size: 14px;
                margin: 5px 0 0;
              }
  
              .customer-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-bottom: 15px;
              }
  
              .address {
                grid-column: span 2;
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
            </style>
          </head>
          <body>
            <div class="content">
              ${printRef.current.innerHTML}
            </div>
          </body>
        </html>
      `;

      const opt = {
        margin: 10,
        filename: `orcamento_${budget.id}.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };

      html2pdf().set(opt).from(htmlContent).save();
    }
  };

  const formattedDate = format(
    budget.order_date instanceof Date ? budget.order_date :
      budget.order_date ? new Date(budget.order_date) : new Date(),
    'dd/MM/yyyy'
  );

  const formattedValidityDate = format(
    budget.validity_date instanceof Date ? budget.validity_date :
      budget.validity_date ? new Date(budget.validity_date) : new Date(),
    'dd/MM/yyyy'
  );

  return (
    <div className="space-y-6">
      {/* Conteúdo formatado para impressão */}
      <div ref={printRef} className="p-6 bg-white rounded-md shadow-sm text-black">
        {/* Cabeçalho da empresa */}
        <div className="company-header text-center my-4">
          <h1 className="text-2xl font-bold uppercase">ORÇAMENTO</h1>
          <p className="text-sm mt-2">
            Rua João Alves de Godoi, nº44 - Telefone: (11) 4018-4677 - {formattedDate}
          </p>
        </div>

        {/* Dados do cliente em formato de duas colunas */}
        <div className="customer-info grid grid-cols-2 gap-4 text-sm mb-4">
          <div>
            <strong>Nome: </strong>
            <span>{budget.customer_name || "Cliente não encontrado"}</span>
          </div>
          <div>
            <strong>Telefone: </strong>
            <span>{budget.customer_phone || "-"}</span>
          </div>
          <div className="address col-span-2">
            <strong>Endereço: </strong>
            <span>{budget.customer_address || "-"}</span>
          </div>
        </div>

        {/* Lista de itens */}
        <div>
          {budget.items && budget.items.length > 0 ? (
            <table className="w-full border text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-2 text-center qty-col">Quantidade</th>
                  <th className="p-2 text-left">Produto</th>
                  <th className="p-2 text-right">Preço Unitário</th>
                  <th className="p-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {budget.items.map((item, index) => (
                  <React.Fragment key={index}>
                    <tr className="border-b">
                      <td className="p-2 text-center">{item.quantity}</td>
                      <td className="p-2">
                        {getProductName(item.product_id)}
                        {item.observation && (
                          <div className="item-observation mt-1">
                            Obs: {item.observation}
                          </div>
                        )}
                      </td>

                      <td className="p-2 text-right price-unit">
                        <div className="money">
                          <span>R$</span>
                          <span>{formatCurrency(Number(item.unit_price)).replace("R$", "").trim()}</span>
                        </div>
                      </td>

                      <td className="p-2 text-right subtotal">
                        <div className="money">
                          <span>R$</span>
                          <span>{formatCurrency(Number(item.quantity * item.unit_price)).replace("R$", "").trim()}</span>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-muted-foreground">Nenhum item encontrado</p>
          )}
        </div>

        {/* Total */}
        <div className="total text-right text-lg font-bold mt-4">
          Total: {formatCurrency(Number(budget.total))}
        </div>

        {/* Observações */}
        {budget.observations && (
          <div className="observations mt-4">
            <h3 className="font-bold">Observações:</h3>
            <p>{budget.observations}</p>
          </div>
        )}

        {/* Validade */}
        <div className="validity text-right mt-4">
          <p>Validade do orçamento: {formattedValidityDate}</p>
        </div>
      </div>

      {/* Botões de ação */}
      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={handleDownloadPDF} className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Baixar PDF
        </Button>
        <Button variant="outline" onClick={handlePrint} className="flex items-center gap-2">
          <Printer className="h-4 w-4" />
          Imprimir
        </Button>
        <Button 
          variant="outline" 
          onClick={onClose}
          className="flex items-center gap-2"
        >
          Fechar
        </Button>
      </div>
      
      {/* Custom action buttons for budget-to-order transformation */}
      <div className="border-t pt-4">
        <BudgetActionButtons 
          isSubmitting={false} 
          isEditing={false}
          budget={budget}
        />
      </div>
    </div>
  );
};

export default BudgetDetails;

