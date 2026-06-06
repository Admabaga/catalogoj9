import { CONTAINER, SORT_OPTIONS, type SortKey } from "../constants";

interface Props {
  count: number;
  query: string;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
}

/** Barra de resultados + selector de orden. */
export default function Toolbar({ count, query, sort, onSortChange }: Props) {
  return (
    <div className={`${CONTAINER} flex items-center justify-between gap-3 pb-3 pt-6`}>
      <p className="text-sm text-slate-500">
        <span className="font-semibold text-slate-800">{count}</span>{" "}
        {count === 1 ? "resultado" : "resultados"}
        {query && <> para «{query}»</>}
      </p>
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortKey)}
        aria-label="Ordenar"
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 outline-none focus:border-brand-400"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
