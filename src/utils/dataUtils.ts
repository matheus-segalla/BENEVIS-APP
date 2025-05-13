
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

/**
 * Calculate final total after discount
 * @param subtotal Original total before discount
 * @param discount Discount amount (not percentage)
 * @returns Final total after discount
 */
export const calculateFinalTotal = (subtotal: number, discount: number = 0): number => {
  return Math.max(0, subtotal - discount);
};
