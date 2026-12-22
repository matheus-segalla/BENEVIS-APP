
import { useState, useEffect } from "react";
import { calculateDiscountedTotal, roundCurrency } from "@/lib/money";

type UseDiscountLogicProps = {
  initialDiscount: number;
  total: number;
};

export const useDiscountLogic = ({ initialDiscount = 0, total = 0 }: UseDiscountLogicProps) => {
  const [discount, setDiscount] = useState(initialDiscount);
  const [finalTotal, setFinalTotal] = useState(total);
  
  useEffect(() => {
    setFinalTotal(calculateDiscountedTotal(total, discount));
  }, [total, discount]);
  
  const handleDiscountChange = (value: number) => {
    const safeValue = roundCurrency(value);
    const validDiscount = Math.min(Math.max(0, safeValue), roundCurrency(total));
    setDiscount(validDiscount);
  };
  
  const resetDiscount = () => {
    setDiscount(0);
  };
  
  return {
    discount,
    finalTotal,
    handleDiscountChange,
    resetDiscount,
    setDiscount, // Explicitly expose setDiscount for direct state manipulation
  };
};
