# Catálogo J9 — Tienda web

Catálogo digital (React + Vite + TS + Tailwind) generado a partir de los 4 PDFs
de catálogo. Carrito de selección + contacto con asesor por WhatsApp con la lista
de productos y la forma de pago (contado / crédito).

## Correr en local
```bash
npm install
npm run dev      # http://localhost:5180
npm run build    # genera dist/ para producción
```

## Arquitectura (por capas, SRP)
```
src/
  config.ts        Datos de la tienda (marca, WhatsApp, categorías)
  constants.ts     Constantes de UI (PAGE_SIZE, contenedor, orden…)
  types.ts         Tipos del dominio (Product, Variant, CartLine…)
  lib/             Lógica pura, sin React
    format.ts        fmtCOP, imageUrl, variantLabel
    pricing.ts       precios, totales, crédito
    whatsapp.ts      armado de mensajes/links wa.me
    cn.ts            merge de clases
  hooks/           Estado/lógica con React
    useCart.ts       carrito (persistido en localStorage)
    useCatalog.ts    filtro + búsqueda + orden + paginación
    useToast.ts      notificación efímera
    useCheckout.ts   nombre/pago/plazo + envío a WhatsApp
  components/      UI presentacional (un componente = una responsabilidad)
    Header, SearchBar, CartButton, CategoryTabs, Hero, Toolbar,
    ProductGrid, ProductCard, ProductModal, VariantPicker,
    CartDrawer, CartLineItem, QuantityStepper, CreditEstimator,
    Toast, FloatingCartButton, Footer, PromoBar, icons/
  App.tsx          Solo composición (orquesta hooks + componentes)
```
Principios: la UI no contiene lógica de negocio (vive en `lib/` y `hooks/`),
los componentes reciben todo por props (testeables y reutilizables), y no hay
números mágicos sueltos (centralizados en `constants.ts`).

## Editar datos de la tienda
`src/config.ts`:
- `whatsapp`: número del asesor en formato internacional sin `+` (ej. `573015647384`).
- `name`, `tagline`, `promo`: textos de marca.
- `CATEGORIES`: etiquetas de las pestañas.

## Productos
- Datos en `src/data/products.json` (508 productos).
- Imágenes recortadas en `public/catalog/`.
- Para regenerar desde los PDF: coloca los PDFs en el Desktop y corre:
  ```bash
  python3 extract.py
  ```
  Requiere `poppler` (`brew install poppler`) y `pillow` (`pip3 install pillow`).

## Cómo se digitalizó
- **General / Energía**: 1 producto por bloque (recorte por código + precio único).
- **Muebles**: 1 combo por página (varios códigos incluidos, precio de oferta).
- Precios tomados del texto del PDF. En portadas de "COMBO" con precios en
  imagen estilizada, el valor puede caer en el "antes"; el asesor confirma al cotizar.

## Flujo de compra
1. El cliente navega/busca/filtra y agrega productos al carrito (persiste en localStorage).
2. Elige **Contado** o **Crédito** (con simulador de cuota referencial).
3. "Contactar asesor" abre WhatsApp con el mensaje pre-armado: ítems, códigos,
   cantidades, total y forma de pago → el asesor sabe si factura o hace estudio de crédito.
