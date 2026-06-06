import type { CartLine, PaymentMethod, Product } from "../types";
import { STORE } from "../config";
import { fmtCOP } from "./format";
import { cartTotal, fromPrice, hasUnpriced, lineCode, lineUnitPrice } from "./pricing";

const DIVIDER = "------------------------------";

const toWhatsAppUrl = (text: string): string =>
  `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

const paymentLabel = (method: PaymentMethod): string =>
  method === "credito" ? "CRÉDITO (requiere estudio)" : "CONTADO";

/** Arma el cuerpo del pedido para WhatsApp (texto plano, sin emojis). */
export function buildWhatsAppMessage(
  lines: CartLine[],
  method: PaymentMethod,
  name: string
): string {
  const total = cartTotal(lines);
  const items = lines.flatMap((l, i) => {
    const size = l.variant?.size ? ` - ${l.variant.size}` : "";
    return [
      `${i + 1}. *${l.product.name}*${size}`,
      `   Cód. ${lineCode(l)} - Cant. ${l.qty} - ${fmtCOP(lineUnitPrice(l))}`,
    ];
  });

  const totalLine =
    total > 0
      ? `*Total estimado:* ${fmtCOP(total)}${hasUnpriced(lines) ? " (+ ítems por cotizar)" : ""}`
      : "*Total:* por cotizar";

  return [
    `*NUEVO PEDIDO - ${STORE.name}*`,
    DIVIDER,
    `*Cliente:* ${name.trim()}`,
    `*Pago:* ${paymentLabel(method)}`,
    "",
    "*Productos de interés:*",
    ...items,
    "",
    DIVIDER,
    totalLine,
    ...(method === "credito"
      ? ["", "Quiero validar opciones de *crédito / financiación*."]
      : []),
    "",
    "_Enviado desde el catálogo web_",
  ].join("\n");
}

/** URL `wa.me` con el pedido completo del carrito. */
export const buildWhatsAppUrl = (
  lines: CartLine[],
  method: PaymentMethod,
  name: string
): string => toWhatsAppUrl(buildWhatsAppMessage(lines, method, name));

/** URL `wa.me` para consultar por un único producto. */
export function singleProductWhatsApp(product: Product): string {
  const codes = product.codes?.length ? product.codes.join(", ") : product.code;
  return toWhatsAppUrl(
    `Hola, me interesa este producto del ${STORE.name}:\n\n` +
      `${product.name}\nCódigo: ${codes}\nPrecio: ${fmtCOP(fromPrice(product))}\n\n` +
      `¿Me das más información?`
  );
}
