import type { Variant } from "../types";
import { cn, fmtCOP } from "../lib";

interface Props {
  variants: Variant[];
  selected: Variant | null;
  onSelect: (variant: Variant) => void;
}

/** Selector de talla/medida de un producto con variantes. */
export default function VariantPicker({ variants, selected, onSelect }: Props) {
  return (
    <>
      <p className="mt-3 mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Elige la medida
      </p>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => (
          <button
            key={v.code}
            onClick={() => onSelect(v)}
            className={cn(
              "rounded-xl border px-3 py-2 text-left text-sm transition",
              selected?.code === v.code
                ? "border-brand-600 bg-brand-50 ring-1 ring-brand-200"
                : "border-slate-200 hover:border-brand-300"
            )}
          >
            <span className="block font-semibold text-slate-800">
              {v.size ?? `Cód. ${v.code}`}
            </span>
            <span className="block text-xs font-bold text-brand-700">
              {fmtCOP(v.price)}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
