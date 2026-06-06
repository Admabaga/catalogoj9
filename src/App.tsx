import { useState } from "react";
import productsData from "./data/products.json";
import type { Product, Variant } from "./types";
import { useCart } from "./hooks/useCart";
import { useCatalog } from "./hooks/useCatalog";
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
  const cart = useCart();
  const catalog = useCatalog(PRODUCTS);
  const toast = useToast();

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = (product: Product, qty = 1, variant?: Variant) => {
    cart.add(product, qty, variant);
    toast.show("Agregado al carrito");
  };

  return (
    <div className="min-h-screen">
      <PromoBar />

      <Header
        query={catalog.query}
        onSearch={catalog.search}
        category={catalog.category}
        onSelectCategory={catalog.selectCategory}
        cartCount={cart.count}
        onOpenCart={() => setCartOpen(true)}
        onHome={() => catalog.selectCategory("all")}
      />

      {catalog.showHero && <Hero productCount={PRODUCTS.length} />}

      <Toolbar
        count={catalog.filtered.length}
        query={catalog.query}
        sort={catalog.sort}
        onSortChange={catalog.setSort}
      />

      <ProductGrid
        products={catalog.visible}
        isInCart={cart.has}
        onAdd={addToCart}
        onOpen={setActiveProduct}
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
          setActiveProduct(null);
        }}
        onClose={() => setActiveProduct(null)}
      />

      <CartDrawer
        open={cartOpen}
        lines={cart.lines}
        onClose={() => setCartOpen(false)}
        onQty={cart.setQty}
        onRemove={cart.remove}
        onClear={cart.clear}
      />

      <Toast message={toast.message} />
    </div>
  );
}
