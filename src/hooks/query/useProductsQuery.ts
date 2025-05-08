
// This file is kept for backward compatibility
// It re-exports everything from the new structure
// This allows existing code to continue working while we transition

import { useProducts, PRODUCTS_QUERY_KEY, ProductCategory, NewProduct } from './products';
import type { ProductsQueryOptions } from './products';

export { PRODUCTS_QUERY_KEY, ProductCategory, type NewProduct, type ProductsQueryOptions };

export const useProductsQuery = useProducts;
