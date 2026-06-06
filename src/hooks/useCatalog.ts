import { useDeferredValue, useMemo, useState } from "react";
import type { Product } from "../types";
import { PAGE_SIZE, type SortKey } from "../constants";

export const ALL_CATEGORIES = "all";

const matchesQuery = (product: Product, query: string): boolean =>
  product.name.toLowerCase().includes(query) ||
  product.code.includes(query) ||
  (product.codes?.some((c) => c.includes(query)) ?? false);

const sorters: Record<SortKey, ((a: Product, b: Product) => number) | null> = {
  relevance: null,
  "price-asc": (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  "price-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1),
};

interface CatalogOptions {
  category: string;
  query: string;
  sort: SortKey;
}

export function useCatalog(products: Product[], opts: CatalogOptions) {
  const { category, query, sort } = opts;
  const [limit, setLimit] = useState(PAGE_SIZE);

  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filtered = useMemo(() => {
    let list = products;
    if (category !== ALL_CATEGORIES)
      list = list.filter((p) => p.catalog === category);
    if (deferredQuery) list = list.filter((p) => matchesQuery(p, deferredQuery));
    const sorter = sorters[sort];
    return sorter ? [...list].sort(sorter) : list;
  }, [products, category, deferredQuery, sort]);

  const resetLimit = () => setLimit(PAGE_SIZE);
  const loadMore = () => setLimit((l) => l + PAGE_SIZE * 2);

  return {
    resetLimit,
    loadMore,
    filtered,
    visible: filtered.slice(0, limit),
    hasMore: limit < filtered.length,
    remaining: Math.max(filtered.length - limit, 0),
    showHero: category === ALL_CATEGORIES && !deferredQuery,
  };
}
