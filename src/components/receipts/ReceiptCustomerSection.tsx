
import React from "react";
import type { Receipt } from "@/types/receipts";

type ReceiptCustomerSectionProps = {
  receipt: Receipt;
};

const ReceiptCustomerSection: React.FC<ReceiptCustomerSectionProps> = ({ receipt }) => {
  const hasCustomerInfo = receipt.client_name || receipt.client_phone || receipt.client_address || receipt.observation;
  
  if (!hasCustomerInfo) return null;
  
  return (
    <div className="customer-info grid grid-cols-2 gap-4 text-sm mb-4">
      {receipt.client_name && (
        <div>
          <strong>Nome: </strong>
          <span>{receipt.client_name}</span>
        </div>
      )}
      
      {receipt.client_phone && (
        <div>
          <strong>Telefone: </strong>
          <span>{receipt.client_phone}</span>
        </div>
      )}
      
      {receipt.client_address && (
        <div>
          <strong>Endereço: </strong>
          <span>{receipt.client_address}</span>
        </div>
      )}
      
      {receipt.observation && (
        <div>
          <strong>Observações: </strong>
          <span>{receipt.observation}</span>
        </div>
      )}
    </div>
  );
};

export default ReceiptCustomerSection;
