
// This file is kept for backward compatibility
// It re-exports everything from the new structure
// This allows existing code to continue working while we transition

import { useProducts, PRODUCTS_QUERY_KEY, ProductCategory } from './products';
import type { ProductsQueryOptions, NewProduct } from './products';

export { PRODUCTS_QUERY_KEY, ProductCategory };
export type { ProductsQueryOptions, NewProduct };

export const useProductsQuery = useProducts;
