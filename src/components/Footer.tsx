import { STORE } from "../config";
import { CONTAINER } from "../constants";

/** Pie de página con la marca y notas legales. */
export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white py-8">
      <div className={`${CONTAINER} text-center text-sm text-slate-400`}>
        <p className="font-semibold text-slate-600">{STORE.name}</p>
        <p className="mt-1">{STORE.tagline}</p>
        <p className="mt-3 text-xs">
          Precios sujetos a cambio. Imágenes de referencia tomadas del catálogo
          oficial.
        </p>
      </div>
    </footer>
  );
}
