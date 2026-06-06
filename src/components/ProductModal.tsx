import { useEffect, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import type { Product, Variant } from "../types";
import { cn, fmtCOP, fromPrice, imageUrl, singleProductWhatsApp } from "../lib";
import VariantPicker from "./VariantPicker";

interface Props {
  product: Product | null;
  inCart: boolean;
  onAdd: (product: Product, qty?: number, variant?: Variant) => void;
  onClose: () => void;
}

/** Selecciona la variante por defecto (la más económica) de un producto. */
const defaultVariant = (product: Product): Variant | null => {
  const variants = product.variants;
  if (!variants?.length) return null;
  const priced = variants.filter((v) => v.price != null);
  return [...priced].sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0] ?? variants[0];
};

export default function ProductModal({ product, inCart, onAdd, onClose }: Props) {
  const [variant, setVariant] = useState<Variant | null>(null);

  useEffect(() => {
    setVariant(product ? defaultVariant(product) : null);
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!product) return null;

  const variants = product.variants ?? [];
  const codes = product.codes?.length ? product.codes : [product.code];
  const price = variants.length ? variant?.price ?? null : product.price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl animate-pop sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <span className="text-xs font-medium uppercase tracking-wide text-brand-600">
            {product.catalogName}
          </span>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="flex items-center justify-center bg-slate-50 p-3">
            <img
              src={imageUrl(product.img)}
              alt={product.name}
              decoding="async"
              className="max-h-[55vh] w-full object-contain"
            />
          </div>
          <div className="p-5">
            <h2 className="text-lg font-bold leading-tight text-slate-900">
              {product.name}
            </h2>

            {variants.length > 0 ? (
              <VariantPicker
                variants={variants}
                selected={variant}
                onSelect={setVariant}
              />
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {codes.map((c) => (
                  <span
                    key={c}
                    className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500"
                  >
                    Cód. {c}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-4 text-2xl font-extrabold text-brand-700">
              {fmtCOP(price ?? fromPrice(product))}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 p-4 sm:flex-row">
          <a
            href={singleProductWhatsApp(product)}
            target="_blank"
            rel="noreferrer"
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Preguntar por WhatsApp
          </a>
          <button
            onClick={() => onAdd(product, 1, variant ?? undefined)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold text-white transition",
              inCart ? "bg-emerald-600 hover:bg-emerald-700" : "bg-brand-600 hover:bg-brand-700"
            )}
          >
            {inCart ? <Check size={16} /> : <Plus size={16} />}
            {inCart ? "Agregado al carrito" : "Agregar al carrito"}
          </button>
        </div>
      </div>
    </div>
  );
}
