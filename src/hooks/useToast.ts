import { useCallback, useEffect, useRef, useState } from "react";
import { TOAST_DURATION_MS } from "../constants";

/** Toast efímero de un solo mensaje con auto-cierre. */
export function useToast(duration = TOAST_DURATION_MS) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number>(0);

  const show = useCallback(
    (text: string) => {
      setMessage(text);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMessage(null), duration);
    },
    [duration]
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { message, show };
}
