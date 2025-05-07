
import React from "react";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

type AccountPrintButtonProps = {
  onPrint: () => void;
};

const AccountPrintButton: React.FC<AccountPrintButtonProps> = ({ onPrint }) => {
  return (
    <Button
      onClick={onPrint}
      variant="outline"
      className="flex items-center gap-1 print:hidden"
      type="button"
    >
      <Printer className="h-4 w-4" /> Imprimir
    </Button>
  );
};

export default AccountPrintButton;
