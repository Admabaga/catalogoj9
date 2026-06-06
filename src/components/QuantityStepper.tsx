import { Minus, Plus } from "lucide-react";

interface Props {
  qty: number;
  onChange: (qty: number) => void;
}

/** Control de cantidad +/-. */
export default function QuantityStepper({ qty, onChange }: Props) {
  return (
    <div className="flex items-center rounded-lg border border-slate-200">
      <button
        onClick={() => onChange(qty - 1)}
        aria-label="Quitar uno"
        className="px-2 py-1 text-slate-500 hover:text-brand-600"
      >
        <Minus size={14} />
      </button>
      <span className="w-7 text-center text-sm font-semibold">{qty}</span>
      <button
        onClick={() => onChange(qty + 1)}
        aria-label="Agregar uno"
        className="px-2 py-1 text-slate-500 hover:text-brand-600"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
