import { STORE } from "../config";
import { CONTAINER } from "../constants";

interface Props {
  productCount: number;
}

const HIGHLIGHTS = ["Crédito & Contado", "Asesoría directa"];

/** Sección destacada de la portada. */
export default function Hero({ productCount }: Props) {
  return (
    <section className={`${CONTAINER} pt-6`}>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 px-6 py-10 text-white sm:px-12 sm:py-14">
        <div className="relative z-10 max-w-xl">
          <p className="mb-2 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            Catálogo Junio · J9
          </p>
          <h1 className="text-3xl font-black leading-tight sm:text-4xl lg:text-5xl xl:text-6xl">
            Todo para tu hogar, en un solo lugar
          </h1>
          <p className="mt-3 text-sm text-brand-100 sm:text-base lg:text-lg">
            {STORE.tagline}. Compra de contado o a crédito y un asesor te acompaña
            por WhatsApp.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
            <span className="rounded-full bg-white/15 px-4 py-2">
              {productCount}+ productos
            </span>
            {HIGHLIGHTS.map((h) => (
              <span key={h} className="rounded-full bg-white/15 px-4 py-2">
                {h}
              </span>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-56 w-56 rounded-full bg-accent-500/30 blur-2xl" />
      </div>
    </section>
  );
}
