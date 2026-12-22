
import React from "react";
import { COMPANY_INFO, formatSellerName, type SellerName } from "@/constants/business";

type ReceiptCompanyHeaderProps = {
  formattedDate: string;
  seller?: SellerName | null;
};

const ReceiptCompanyHeader: React.FC<ReceiptCompanyHeaderProps> = ({
  formattedDate,
  seller
}) => {
  return (
    <div className="company-header flex justify-between items-center border-b border-gray-200 pb-4 mb-6">
      <div>
        <h1 className="text-xl font-bold uppercase">{COMPANY_INFO.name}</h1>
        <p className="text-sm text-gray-600">{COMPANY_INFO.addressWithPhone}</p>
      </div>
      <div>
        <p className="text-sm"><strong>Data:</strong> {formattedDate}</p>
        {seller && (
          <p className="text-sm"><strong>Vendedor:</strong> {formatSellerName(seller)}</p>
        )}
      </div>
    </div>
  );
};

export default ReceiptCompanyHeader;
