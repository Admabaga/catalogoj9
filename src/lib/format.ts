import type { Variant } from "../types";

/** Formatea un valor a pesos colombianos. `null` => "Consultar". */
export const fmtCOP = (value: number | null): string =>
  value == null
    ? "Consultar"
    : "$" + value.toLocaleString("es-CO", { maximumFractionDigits: 0 });

/** Resuelve la URL pública de una imagen del catálogo respetando el BASE_URL. */
export const imageUrl = (path: string): string => import.meta.env.BASE_URL + path;

/** Etiqueta legible de una variante (talla/medida). */
export const variantLabel = (variant?: Variant): string =>
  variant?.size ? ` · ${variant.size}` : "";
