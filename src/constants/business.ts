export const COMPANY_INFO = {
  name: "BENEVIS MATERIAIS PARA CONSTRUÇÃO",
  shortName: "BENEVIS",
  address: "Rua João Alves de Godoi, nº44",
  phone: "(11) 4018-4677",
  addressWithPhone: "Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677",
  budgetAddressLine: "Rua João Alves de Godoi, nº44 - Telefone: (11) 4018-4677",
} as const;

export const SELLERS = ["matheus", "marcos", "vinicius", "alexandre"] as const;

export type SellerName = (typeof SELLERS)[number];

export const SELLER_OPTIONS: ReadonlyArray<{ value: SellerName; label: string }> = [
  { value: "matheus", label: "Matheus" },
  { value: "marcos", label: "Marcos" },
  { value: "vinicius", label: "Vinicius" },
  { value: "alexandre", label: "Alexandre" },
];

export function formatSellerName(seller: string): string {
  if (!seller) return "";
  return seller.charAt(0).toUpperCase() + seller.slice(1);
}

export const PRODUCT_UNITS = [
  { value: "un", label: "UN" },
  { value: "kg", label: "Kilogramas (kg)" },
  { value: "m²", label: "Metro Quadrado (m²)" },
  { value: "m³", label: "Metro Cúbico (m³)" },
  { value: "m", label: "Metro (m)" },
  { value: "saco", label: "Saco" },
  { value: "barra", label: "Barra" },
  { value: "litro", label: "Litro" },
] as const;
