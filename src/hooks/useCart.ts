import { useCallback, useEffect, useMemo, useState } from "react";
import type { CartLine, Product, Variant } from "../types";
import { BUSINESS } from "../config";

const STORAGE_KEY = "catalogo-j9-cart";

const clampQty = (qty: number): number =>
  Math.min(Math.max(qty, 1), BUSINESS.maxQtyPerItem);

/** Identifica una línea por producto + variante (tallas como líneas distintas). */
const lineKey = (product: Product, variant?: Variant): string =>
  variant ? `${product.id}::${variant.code}` : product.id;

function loadCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

/** Estado del carrito persistido en localStorage. */
export function useCart() {
  const [lines, setLines] = useState<CartLine[]>(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const add = useCallback((product: Product, qty = 1, variant?: Variant) => {
    const key = lineKey(product, variant);
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.key === key);
      if (idx < 0) return [...prev, { key, product, qty: clampQty(qty), variant }];
      return prev.map((l, i) =>
        i === idx ? { ...l, qty: clampQty(l.qty + qty) } : l
      );
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty: clampQty(qty) } : l))
    );
  }, []);

  const remove = useCallback(
    (key: string) => setLines((prev) => prev.filter((l) => l.key !== key)),
    []
  );

  const clear = useCallback(() => setLines([]), []);

  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const has = useCallback(
    (productId: string) => lines.some((l) => l.product.id === productId),
    [lines]
  );

  return { lines, add, setQty, remove, clear, count, has };
}

export type Cart = ReturnType<typeof useCart>;
