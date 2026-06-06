// Constantes de UI compartidas (evita números mágicos repartidos por el código).

/** Productos por "página" en la grilla (paginación incremental). */
export const PAGE_SIZE = 24;

/** Duración del toast en milisegundos. */
export const TOAST_DURATION_MS = 2400;

/** Ancho del contenedor central responsive (móvil → desktop grande). */
const CONTAINER_WIDTH = "mx-auto w-full max-w-7xl 2xl:max-w-screen-2xl";

/** Contenedor con padding estándar. */
export const CONTAINER = `${CONTAINER_WIDTH} px-4 sm:px-6 lg:px-8`;

/** Contenedor con padding reducido (pestañas/barras deslizables). */
export const CONTAINER_NARROW = `${CONTAINER_WIDTH} px-2 sm:px-5 lg:px-7`;

/** Opciones de ordenamiento de la grilla. */
export const SORT_OPTIONS = [
  { value: "relevance", label: "Más relevantes" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];
