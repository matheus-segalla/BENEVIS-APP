
import React, { forwardRef } from "react";
import PrintableAccountContent from "../print/PrintableAccountContent";
import PrintableHistoryItem from "../history/PrintableHistoryItem";

type PrintableContentProps = {
  account: any;
  customer: any;
  items: any[];
  payments: any[];
  historyItem?: any;
};

const PrintableContent = forwardRef<HTMLDivElement, PrintableContentProps>(
  ({ account, customer, items, payments, historyItem }, ref) => {
    return (
      <div ref={ref}>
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
    );
  }
);

PrintableContent.displayName = "PrintableContent";

export default PrintableContent;
