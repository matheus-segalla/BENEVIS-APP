
export * from './types';
export * from './useProductsQuery';
export * from './useProductMutations';

import { useProductsQuery } from './useProductsQuery';
import { useProductMutations } from './useProductMutations';

/**
 * Combined hook that provides both query and mutation capabilities for products
 */
export const useProducts = (options = {}) => {
  const queryResults = useProductsQuery(options);
  const mutations = useProductMutations();
  
  return {
    ...queryResults,
    ...mutations
  };
};
