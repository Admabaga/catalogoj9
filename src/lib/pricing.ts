import type { CartLine, Product } from "../types";

/** Tasa efectiva anual promedio referencial entre entidades de consumo (CO). */
export const AVG_EA = 0.25;

/** Precio "desde" de un producto (mínimo entre variantes, o su precio directo). */
export function fromPrice(product: Product): number | null {
  const prices =
    product.variants
      ?.map((v) => v.price)
      .filter((p): p is number => p != null) ?? [];
  return prices.length ? Math.min(...prices) : product.price;
}

/** Precio unitario de una línea del carrito (según la variante elegida). */
export const lineUnitPrice = (line: CartLine): number | null =>
  line.variant ? line.variant.price : line.product.price;

/** Código de la línea del carrito (de la variante si existe). */
export const lineCode = (line: CartLine): string =>
  line.variant ? line.variant.code : line.product.code;

/** Total estimado del carrito (ignora ítems sin precio). */
export const cartTotal = (lines: CartLine[]): number =>
  lines.reduce((sum, l) => sum + (lineUnitPrice(l) ?? 0) * l.qty, 0);

/** ¿Hay líneas sin precio (a cotizar)? */
export const hasUnpriced = (lines: CartLine[]): boolean =>
  lines.some((l) => lineUnitPrice(l) == null);

/**
 * Cuota mensual aproximada con tasa promedio referencial.
 * Es orientativa; el asesor confirma según la entidad y el estudio de crédito.
 */
export function creditMonthly(total: number, months: number): number {
  if (total <= 0 || months <= 0) return 0;
  const monthlyRate = Math.pow(1 + AVG_EA, 1 / 12) - 1;
  return Math.round(
    (total * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
  );
}
