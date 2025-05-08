
import React from "react";
import PrintableAccountContent from "../print/PrintableAccountContent";

type PrintableContentProps = {
  printRef: React.RefObject<HTMLDivElement>;
  clearAccountPrintRef: React.RefObject<HTMLDivElement>;
  account: any;
  customer: any;
  items: any[];
  payments: any[];
};

const PrintableContent: React.FC<PrintableContentProps> = ({
  printRef,
  clearAccountPrintRef,
  account,
  customer,
  items,
  payments,
}) => {
  return (
    <>
      {/* Hidden printable content for regular printing */}
      <div className="hidden">
        <div ref={printRef}>
          <PrintableAccountContent
            account={account}
            customer={customer}
            items={items}
            payments={payments}
          />
        </div>
      </div>

      {/* Hidden printable content for account clearing */}
      <div className="hidden">
        <div ref={clearAccountPrintRef}>
          <PrintableAccountContent
            account={account}
            customer={customer}
            items={items}
            payments={payments}
          />
        </div>
      </div>
    </>
  );
};

export default PrintableContent;
