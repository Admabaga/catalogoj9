import type { Product } from "../types";
import { CONTAINER } from "../constants";
import ProductCard from "./ProductCard";

interface Props {
  products: Product[];
  isInCart: (productId: string) => boolean;
  onAdd: (product: Product) => void;
  onOpen: (product: Product) => void;
  hasMore: boolean;
  remaining: number;
  onLoadMore: () => void;
}

/** Grilla responsive de productos con estado vacío y "ver más". */
export default function ProductGrid({
  products,
  isInCart,
  onAdd,
  onOpen,
  hasMore,
  remaining,
  onLoadMore,
}: Props) {
  if (products.length === 0) {
    return (
      <main className={`${CONTAINER} pb-16`}>
        <div className="py-24 text-center text-slate-400">
          <p className="text-lg font-semibold text-slate-500">Sin resultados</p>
          <p className="mt-1 text-sm">Prueba con otra palabra o categoría.</p>
        </div>
      </main>
    );
  }

  return (
    <main className={`${CONTAINER} pb-16`}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:gap-5 xl:grid-cols-5 2xl:grid-cols-6">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            inCart={isInCart(p.id)}
            onAdd={onAdd}
            onOpen={onOpen}
          />
        ))}
      </div>

      {hasMore && (
        <div className="mt-10 text-center">
          <button
            onClick={onLoadMore}
            className="rounded-xl border border-slate-200 bg-white px-8 py-3 text-sm font-semibold text-slate-700 shadow-card transition hover:border-brand-300 hover:text-brand-600"
          >
            Ver más productos ({remaining} restantes)
          </button>
        </div>
      )}
    </main>
  );
}
