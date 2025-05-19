
import React from "react";
import type { Receipt } from "@/types/receipts";

type ReceiptCustomerSectionProps = {
  receipt: Receipt;
};

const ReceiptCustomerSection: React.FC<ReceiptCustomerSectionProps> = ({ receipt }) => {
  return (
    <div className="grid grid-cols-2 gap-2 mb-2 text-xs">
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
        <p><strong>Observações:</strong> {receipt.observation || '-'}</p>
      </div>
    </div>
  );
};

export default ReceiptCustomerSection;
