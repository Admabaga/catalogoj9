import { ShoppingCart } from "lucide-react";

interface Props {
  count: number;
  onClick: () => void;
}

/** Botón del carrito en el header, con contador. */
export default function CartButton({ count, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      aria-label="Abrir carrito"
      className="relative shrink-0 rounded-xl bg-slate-900 p-2.5 text-white transition hover:bg-slate-700"
    >
      <ShoppingCart size={20} />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1 text-xs font-bold text-white animate-pop">
          {count}
        </span>
      )}
    </button>
  );
}
