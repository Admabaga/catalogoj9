import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import productsData from "./data/products.json";
import type { Product, Variant } from "./types";
import { type SortKey } from "./constants";
import { useCart } from "./hooks/useCart";
import { useCatalog, ALL_CATEGORIES } from "./hooks/useCatalog";
import { useToast } from "./hooks/useToast";
import PromoBar from "./components/PromoBar";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Toolbar from "./components/Toolbar";
import ProductGrid from "./components/ProductGrid";
import Footer from "./components/Footer";
import ProductModal from "./components/ProductModal";
import CartDrawer from "./components/CartDrawer";
import Toast from "./components/Toast";

const PRODUCTS = productsData as Product[];

export default function App() {
  const [params, setParams] = useSearchParams();

  const category  = params.get("cat")  ?? ALL_CATEGORIES;
  const query     = params.get("q")    ?? "";
  const sort      = (params.get("sort") ?? "relevance") as SortKey;
  const productId = params.get("p")    ?? null;
  const cartOpen  = params.get("cart") === "1";

  const setParam = useCallback(
    (key: string, value: string | null) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value == null || value === "") next.delete(key);
        else next.set(key, value);
        return next;
      }, { replace: false });
    },
    [setParams],
  );

  const selectCategory = useCallback((next: string) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      if (next === ALL_CATEGORIES) n.delete("cat"); else n.set("cat", next);
      n.delete("p");
      return n;
    }, { replace: false });
  }, [setParams]);

  const search = useCallback((next: string) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev);
      if (!next) n.delete("q"); else n.set("q", next);
      n.delete("p");
      return n;
    }, { replace: false });
  }, [setParams]);

  const setSort       = useCallback((next: SortKey) => setParam("sort", next === "relevance" ? null : next), [setParam]);
  const openProduct   = useCallback((p: Product) => setParam("p", p.id), [setParam]);
  const closeProduct  = useCallback(() => setParam("p", null), [setParam]);
  const openCart      = useCallback(() => setParam("cart", "1"), [setParam]);
  const closeCart     = useCallback(() => setParam("cart", null), [setParam]);
  const goHome        = useCallback(() => setParams({}, { replace: false }), [setParams]);

  const cart    = useCart();
  const catalog = useCatalog(PRODUCTS, { category, query, sort });
  const toast   = useToast();

  useEffect(() => {
    catalog.resetLimit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, query, sort]);

  const activeProduct = productId
    ? (PRODUCTS.find((p) => p.id === productId) ?? null)
    : null;

  const addToCart = (product: Product, qty = 1, variant?: Variant) => {
    cart.add(product, qty, variant);
    toast.show("Agregado al carrito");
  };

  return (
    <div className="min-h-screen">
      <PromoBar />

      <Header
        query={query}
        onSearch={search}
        category={category}
        onSelectCategory={selectCategory}
        cartCount={cart.count}
        onOpenCart={openCart}
        onHome={goHome}
      />

      {catalog.showHero && <Hero productCount={PRODUCTS.length} />}

      <Toolbar
        count={catalog.filtered.length}
        query={query}
        sort={sort}
        onSortChange={setSort}
      />

      <ProductGrid
        products={catalog.visible}
        isInCart={cart.has}
        onAdd={addToCart}
        onOpen={openProduct}
        hasMore={catalog.hasMore}
        remaining={catalog.remaining}
        onLoadMore={catalog.loadMore}
      />

      <Footer />

      <ProductModal
        product={activeProduct}
        inCart={activeProduct ? cart.has(activeProduct.id) : false}
        onAdd={(product, qty, variant) => {
          addToCart(product, qty, variant);
          closeProduct();
        }}
        onClose={closeProduct}
      />

      <CartDrawer
        open={cartOpen}
        lines={cart.lines}
        onClose={closeCart}
        onQty={cart.setQty}
        onRemove={cart.remove}
        onClear={cart.clear}
      />

      <Toast message={toast.message} />
    </div>
  );
}
