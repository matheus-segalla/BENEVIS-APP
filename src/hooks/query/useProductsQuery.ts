
// This file is kept for backward compatibility
// It re-exports everything from the new structure
// This allows existing code to continue working while we transition

import { useProducts, PRODUCTS_QUERY_KEY } from './products';
import type { ProductsQueryOptions, NewProduct, ProductCategory } from './products';

export { PRODUCTS_QUERY_KEY };
export type { ProductsQueryOptions, NewProduct, ProductCategory };

export const useProductsQuery = useProducts;
