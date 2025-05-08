
import React from "react";
import PrintableAccountContent from "../print/PrintableAccountContent";
import PrintableHistoryItem from "../history/PrintableHistoryItem";

type PrintableContentProps = {
  printRef: React.RefObject<HTMLDivElement>;
  clearAccountPrintRef: React.RefObject<HTMLDivElement>;
  account: any;
  customer: any;
  items: any[];
  payments: any[];
  historyItem?: any;
};

const PrintableContent: React.FC<PrintableContentProps> = ({
  printRef,
  clearAccountPrintRef,
  account,
  customer,
  items,
  payments,
  historyItem,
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
          {historyItem ? (
            <PrintableHistoryItem record={historyItem} />
          ) : (
            <PrintableAccountContent
              account={account}
              customer={customer}
              items={items}
              payments={payments}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default PrintableContent;
