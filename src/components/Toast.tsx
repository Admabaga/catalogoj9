import { CheckCircle2 } from "lucide-react";
import { cn } from "../lib";

interface Props {
  message: string | null;
}

/** Notificación efímera centrada al pie. */
export default function Toast({ message }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 transition-all duration-300",
        message ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      )}
    >
      {message && (
        <div className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lift">
          <CheckCircle2 size={18} className="text-emerald-400" />
          {message}
        </div>
      )}
    </div>
  );
}
