import { Trash2 } from "lucide-react";
import type { CartLine } from "../types";
import { fmtCOP, imageUrl, lineCode, lineUnitPrice } from "../lib";
import QuantityStepper from "./QuantityStepper";

interface Props {
  line: CartLine;
  onQty: (key: string, qty: number) => void;
  onRemove: (key: string) => void;
}

/** Una línea del carrito: imagen, datos, cantidad y precio. */
export default function CartLineItem({ line, onQty, onRemove }: Props) {
  return (
    <li className="flex gap-3 rounded-xl border border-slate-100 p-2">
      <img
        src={imageUrl(line.product.img)}
        alt={line.product.name}
        loading="lazy"
        decoding="async"
        className="h-16 w-16 flex-shrink-0 rounded-lg bg-slate-50 object-contain"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="line-clamp-2 text-sm font-semibold text-slate-800">
          {line.product.name}
        </p>
        <p className="text-xs text-slate-400">
          Cód. {lineCode(line)}
          {line.variant?.size ? ` · ${line.variant.size}` : ""}
        </p>
        <div className="mt-auto flex items-center justify-between pt-1">
          <QuantityStepper qty={line.qty} onChange={(q) => onQty(line.key, q)} />
          <span className="text-sm font-bold text-slate-700">
            {fmtCOP(lineUnitPrice(line))}
          </span>
        </div>
      </div>
      <button
        onClick={() => onRemove(line.key)}
        aria-label="Quitar producto"
        className="self-start p-1 text-slate-300 hover:text-accent-500"
      >
        <Trash2 size={16} />
      </button>
    </li>
  );
}
