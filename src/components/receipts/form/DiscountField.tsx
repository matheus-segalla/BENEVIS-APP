
import React from "react";
import { Input } from "@/components/ui/input";
import { BadgePercent } from "lucide-react";
import { parseDecimalInput, roundCurrency } from "@/lib/money";

type DiscountFieldProps = {
  discount: number;
  onDiscountChange: (value: number) => void;
  className?: string;
};

const DiscountField: React.FC<DiscountFieldProps> = ({ 
  discount, 
  onDiscountChange,
  className = "" 
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = roundCurrency(parseDecimalInput(e.target.value, 2));
    onDiscountChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <BadgePercent size={18} className="text-receipt-600 shrink-0" />
      <Input
        type="number"
        inputMode="decimal"
        placeholder="Desconto"
        value={discount || ""}
        onChange={handleChange}
        className="w-28 h-10 sm:h-9 text-base md:text-sm border-receipt-200 focus-visible:ring-receipt-400 tabular-nums"
        min="0"
        step="0.01"
      />
    </div>
  );
};

export default DiscountField;
