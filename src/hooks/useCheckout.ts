import { useRef, useState } from "react";
import type { CartLine, PaymentMethod } from "../types";
import { buildWhatsAppUrl } from "../lib";

/** Estado y validación del checkout (nombre, pago, plazo) + envío a WhatsApp. */
export function useCheckout(lines: CartLine[]) {
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("contado");
  const [months, setMonths] = useState(12);
  const nameRef = useRef<HTMLInputElement>(null);

  const updateName = (value: string) => {
    setName(value);
    if (value.trim()) setNameError(false);
  };

  const submit = () => {
    if (!name.trim()) {
      setNameError(true);
      nameRef.current?.scrollIntoView({ block: "center" });
      nameRef.current?.focus();
      return;
    }
    window.open(buildWhatsAppUrl(lines, method, name), "_blank");
  };

  return {
    name,
    nameError,
    nameRef,
    updateName,
    method,
    setMethod,
    months,
    setMonths,
    submit,
  };
}
