
import type { Product } from "@/types/models";

/**
 * Options for querying products
 */
export type ProductsQueryOptions = {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
};

/**
 * Valid product categories
 */
export type ProductCategory = 
  | "Geral"
  | "Materiais de Construção"
  | "Ferramentas"
  | "Elétrico"
  | "Hidráulico"
  | "Acabamento"
  | "Jardim"
  | "Pintura";

/**
 * Type for new products (without ID)
 */
export type NewProduct = {
  name: string;
  unit: string;
  price: number;
  category: ProductCategory;
  image_url: string | null;
};

/**
 * Query key for products cache
 */
export const PRODUCTS_QUERY_KEY = "products";
