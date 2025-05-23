
import React from "react";
import type { Receipt } from "@/types/receipts";

type ReceiptCustomerSectionProps = {
  receipt: Receipt;
};

const ReceiptCustomerSection: React.FC<ReceiptCustomerSectionProps> = ({ receipt }) => {
  // Format the seller name with first letter capitalized for display
  const formatSellerName = (seller: string | null) => {
    if (!seller) return '-';
    return seller.charAt(0).toUpperCase() + seller.slice(1);
  };
  
  return (
    <div className="grid grid-cols-2 gap-6 mb-6">
      <div>
        <p><strong>Nome:</strong> {receipt.client_name || '-'}</p>
      </div>
      <div>
        <p><strong>Telefone:</strong> {receipt.client_phone || '-'}</p>
      </div>
      <div>
        <p><strong>Endereço:</strong> {receipt.client_address || '-'}</p>
      </div>
      <div>
        <p><strong>Vendedor:</strong> {formatSellerName(receipt.seller)}</p>
      </div>
      <div className="col-span-2">
        <p><strong>Observações:</strong> {receipt.observation || '-'}</p>
      </div>
    </div>
  );
};

export default ReceiptCustomerSection;
