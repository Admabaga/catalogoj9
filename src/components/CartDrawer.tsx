import { X } from "lucide-react";
import type { CartLine, PaymentMethod } from "../types";
import { BUSINESS } from "../config";
import { cartTotal, cn, fmtCOP, hasUnpriced } from "../lib";
import { useCheckout } from "../hooks/useCheckout";
import CartLineItem from "./CartLineItem";
import CreditEstimator from "./CreditEstimator";
import WhatsAppIcon from "./icons/WhatsAppIcon";

interface Props {
  open: boolean;
  lines: CartLine[];
  onClose: () => void;
  onQty: (key: string, qty: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

const PAYMENT_METHODS: { id: PaymentMethod; label: string }[] = [
  { id: "contado", label: "Contado" },
  { id: "credito", label: "Crédito" },
];

export default function CartDrawer({
  open,
  lines,
  onClose,
  onQty,
  onRemove,
  onClear,
}: Props) {
  const checkout = useCheckout(lines);
  const total = cartTotal(lines);
  const empty = lines.length === 0;

  return (
    <div className={cn("fixed inset-0 z-50", !open && "pointer-events-none")} aria-hidden={!open}>
      <div
        className={cn("absolute inset-0 bg-slate-900/50 transition-opacity", open ? "opacity-100" : "opacity-0")}
        onClick={onClose}
      />
      <aside
        className={cn(
          "absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Tu selección</h2>
            <p className="text-xs text-slate-500">
              {lines.length} {lines.length === 1 ? "producto" : "productos"}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar carrito"
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {empty ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <div className="mb-3 text-5xl">🛒</div>
              <p className="font-medium text-slate-500">Aún no has agregado productos</p>
              <p className="mt-1 text-sm">Explora el catálogo y toca «Agregar».</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {lines.map((l) => (
                <CartLineItem key={l.key} line={l} onQty={onQty} onRemove={onRemove} />
              ))}
            </ul>
          )}
        </div>

        {!empty && (
          <footer className="space-y-3 border-t border-slate-100 bg-slate-50 p-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Tu nombre <span className="text-accent-500">*</span>
              </label>
              <input
                ref={checkout.nameRef}
                value={checkout.name}
                onChange={(e) => checkout.updateName(e.target.value)}
                placeholder="Ej. Adriana Gómez"
                className={cn(
                  "w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2",
                  checkout.nameError
                    ? "border-accent-500 ring-accent-100 focus:border-accent-500"
                    : "border-slate-200 focus:border-brand-400 focus:ring-brand-100"
                )}
              />
              {checkout.nameError && (
                <p className="mt-1 text-xs font-medium text-accent-600">
                  Escribe tu nombre para que el asesor sepa con quién habla.
                </p>
              )}
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Forma de pago
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => checkout.setMethod(m.id)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm font-semibold transition",
                      checkout.method === m.id
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-brand-300"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {checkout.method === "credito" &&
              total > 0 &&
              (BUSINESS.minCreditAmount > 0 && total < BUSINESS.minCreditAmount ? (
                <p className="rounded-xl bg-amber-50 p-3 text-xs leading-tight text-amber-700 ring-1 ring-amber-100">
                  El crédito aplica desde {fmtCOP(BUSINESS.minCreditAmount)}. Agrega
                  más productos o elige Contado.
                </p>
              ) : (
                <CreditEstimator
                  total={total}
                  months={checkout.months}
                  onMonthsChange={checkout.setMonths}
                />
              ))}

            <div className="flex items-baseline justify-between">
              <span className="text-sm text-slate-500">Total estimado</span>
              <span className="text-xl font-extrabold text-slate-900">
                {fmtCOP(total)}
                {hasUnpriced(lines) && (
                  <span className="ml-1 text-xs font-medium text-slate-400">+ a cotizar</span>
                )}
              </span>
            </div>

            <button
              onClick={checkout.submit}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-[#1ebe5b]"
            >
              <WhatsAppIcon />
              Enviar pedido al asesor
            </button>
            <p className="text-center text-[11px] leading-tight text-slate-400">
              Se abrirá WhatsApp con tu pedido listo. Solo pulsa enviar.
            </p>
            <button
              onClick={() => {
                if (window.confirm("¿Vaciar tu selección?")) onClear();
              }}
              className="w-full text-center text-xs font-medium text-slate-400 hover:text-accent-500"
            >
              Vaciar selección
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
