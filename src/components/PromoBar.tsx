import { STORE } from "../config";

/** Franja superior con el mensaje promocional. */
export default function PromoBar() {
  return (
    <div className="bg-brand-900 px-4 py-2 text-center text-xs font-medium text-brand-100">
      {STORE.promo}
    </div>
  );
}
