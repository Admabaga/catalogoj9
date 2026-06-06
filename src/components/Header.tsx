import { STORE } from "../config";
import { CONTAINER } from "../constants";
import CartButton from "./CartButton";
import CategoryTabs from "./CategoryTabs";
import SearchBar from "./SearchBar";

interface Props {
  query: string;
  onSearch: (value: string) => void;
  category: string;
  onSelectCategory: (id: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onHome: () => void;
}

/** Cabecera fija: marca, buscador, carrito y pestañas de categoría. */
export default function Header({
  query,
  onSearch,
  category,
  onSelectCategory,
  cartCount,
  onOpenCart,
  onHome,
}: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className={`${CONTAINER} flex items-center gap-3 py-3 sm:gap-4`}>
        <button onClick={onHome} className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 font-black text-white">
            J9
          </span>
          <span className="hidden text-lg font-extrabold tracking-tight text-slate-900 sm:block">
            {STORE.name}
          </span>
        </button>

        <SearchBar value={query} onChange={onSearch} />
        <CartButton count={cartCount} onClick={onOpenCart} />
      </div>

      <CategoryTabs active={category} onSelect={onSelectCategory} />
    </header>
  );
}
