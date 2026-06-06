import { CATEGORIES } from "../config";
import { CONTAINER_NARROW } from "../constants";
import { cn } from "../lib";

interface Props {
  active: string;
  onSelect: (id: string) => void;
}

/** Pestañas de categorías (deslizables en móvil). */
export default function CategoryTabs({ active, onSelect }: Props) {
  return (
    <nav className={CONTAINER_NARROW} aria-label="Categorías">
      <div className="no-scrollbar flex gap-1 overflow-x-auto pb-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={cn(
              "whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition",
              active === c.id
                ? "bg-brand-600 text-white"
                : "text-slate-500 hover:bg-slate-100"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
