import { AVG_EA, cn, creditMonthly, fmtCOP } from "../lib";

interface Props {
  total: number;
  months: number;
  onMonthsChange: (months: number) => void;
}

const TERMS = [6, 12, 24, 36];

/** Estimación orientativa de cuota mensual a crédito. */
export default function CreditEstimator({ total, months, onMonthsChange }: Props) {
  return (
    <div className="rounded-xl bg-white p-3 text-sm ring-1 ring-slate-100">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-slate-500">Plazo</span>
        <div className="flex gap-1">
          {TERMS.map((mo) => (
            <button
              key={mo}
              onClick={() => onMonthsChange(mo)}
              className={cn(
                "rounded-md px-2 py-0.5 text-xs font-semibold",
                months === mo ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-500"
              )}
            >
              {mo}m
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-slate-500">Desde aprox.</span>
        <span className="text-lg font-extrabold text-brand-700">
          ~{fmtCOP(creditMonthly(total, months))}
          <span className="text-xs font-medium text-slate-400">/mes</span>
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-tight text-slate-400">
        Estimación orientativa con una tasa promedio referencial entre entidades
        (~{Math.round(AVG_EA * 100)}% E.A.). La cuota real puede variar según la
        entidad y el resultado del estudio de crédito.
      </p>
    </div>
  );
}
