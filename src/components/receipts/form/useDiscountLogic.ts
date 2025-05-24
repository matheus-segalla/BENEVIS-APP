
import { useState, useEffect } from "react";

type UseDiscountLogicProps = {
  initialDiscount: number;
  total: number;
};

export const useDiscountLogic = ({ initialDiscount = 0, total = 0 }: UseDiscountLogicProps) => {
  const [discount, setDiscount] = useState(initialDiscount);
  const [finalTotal, setFinalTotal] = useState(total);
  
  useEffect(() => {
    setFinalTotal(Math.max(0, total - discount));
  }, [total, discount]);
  
  const handleDiscountChange = (value: number) => {
    const validDiscount = Math.min(Math.max(0, value), total);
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
