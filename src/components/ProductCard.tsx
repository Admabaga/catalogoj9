import { Check, Plus } from "lucide-react";
import type { Product } from "../types";
import { cn, fmtCOP, fromPrice, imageUrl } from "../lib";

interface Props {
  product: Product;
  inCart: boolean;
  onAdd: (p: Product) => void;
  onOpen: (p: Product) => void;
}

export default function ProductCard({ product, inCart, onAdd, onOpen }: Props) {
  const hasVariants = !!product.variants?.length;
  const price = fromPrice(product);

  // Con variantes: abrir modal para elegir talla en vez de agregar directo
  const handleAdd = () => (hasVariants ? onOpen(product) : onAdd(product));

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-100 transition hover:-translate-y-0.5 hover:shadow-lift">
      <button
        onClick={() => onOpen(product)}
        className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-50"
        aria-label={`Ver ${product.name}`}
      >
        <img
          src={imageUrl(product.img)}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
        />
        {price != null && (
          <span className="absolute left-2 top-2 rounded-full bg-accent-500 px-2.5 py-1 text-xs font-bold text-white shadow">
            {hasVariants ? "Desde " : ""}
            {fmtCOP(price)}
          </span>
        )}
        {hasVariants && (
          <span className="absolute right-2 top-2 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold text-white">
            {product.variants!.length} tallas
          </span>
        )}
        {product.fullPage && (
          <span className="absolute bottom-2 right-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-[10px] font-medium text-white">
            Página del catálogo
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3
          className="line-clamp-2 min-h-[2.5rem] cursor-pointer text-sm font-semibold leading-snug text-slate-800 hover:text-brand-600"
          onClick={() => onOpen(product)}
          title={product.name}
        >
          {product.name}
        </h3>
        <div className="mt-auto flex items-center justify-between">
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
            Cód. {product.code}
          </span>
          <button
            onClick={handleAdd}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
              inCart
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-brand-600 text-white hover:bg-brand-700"
            )}
          >
            {inCart ? <Check size={14} /> : <Plus size={14} />}
            {hasVariants ? "Elegir" : inCart ? "Agregado" : "Agregar"}
          </button>
        </div>
      </div>
    </div>
  );
}
