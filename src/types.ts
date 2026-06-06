export interface Variant {
  code: string;
  size: string | null;
  price: number | null;
}

export interface Product {
  id: string;
  code: string;
  codes?: string[];
  name: string;
  price: number | null;
  catalog: string;
  catalogName: string;
  page: number;
  img: string;
  variants?: Variant[];
  fullPage?: boolean; // la imagen es la página completa (respaldo anti-corte)
}

export interface CartLine {
  key: string; // product.id + variante (para separar tallas)
  product: Product;
  qty: number;
  variant?: Variant;
}

export type PaymentMethod = "contado" | "credito";
