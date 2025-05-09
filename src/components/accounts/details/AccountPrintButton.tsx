
import React from "react";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import PrintOptions from "@/components/shared/PrintOptions";

type AccountPrintButtonProps = {
  onPrint: () => void;
};

const AccountPrintButton: React.FC<AccountPrintButtonProps> = ({ onPrint }) => {
  return (
    <div className="flex items-center gap-2 print:hidden">
      <PrintOptions />
      <Button
        onClick={onPrint}
        variant="outline"
        className="flex items-center gap-1"
        type="button"
      >
        <Printer className="h-4 w-4" /> Imprimir
      </Button>
    </div>
  );
};

export default AccountPrintButton;
