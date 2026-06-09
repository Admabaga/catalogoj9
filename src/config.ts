// Datos de la tienda — edita aquí
export const STORE = {
  name: "Catálogo J9",
  tagline: "Tecnología, hogar, energía y muebles",
  // WhatsApp del asesor en formato internacional sin + ni espacios
  whatsapp: "573017692636",
  // Texto del banner superior
  promo: "Envíos a todo el país · Crédito y contado · Asesoría personalizada",
  // URL pública del sitio (para metadatos al compartir el link)
  url: "https://catalogoj9.onrender.com",
};

// Reglas de negocio (ajustables sin tocar componentes)
export const BUSINESS = {
  // Monto mínimo para financiar a crédito. 0 = sin mínimo.
  minCreditAmount: 0,
  // Máximo de unidades por producto en el carrito.
  maxQtyPerItem: 99,
};

export const CATEGORIES = [
  { id: "all", label: "Todo" },
  { id: "general", label: "Tecnología & Hogar" },
  { id: "energia", label: "Energía & Movilidad" },
  { id: "muebles", label: "Muebles" },
  { id: "muebles_bc", label: "Muebles Bajo Cauca" },
] as const;
