import { useEffect, useState } from "react";
// Keep the element mounted just long enough for its exit transition.
export function usePresence(show) {
  const [mounted, setMounted] = useState(show),
    [visible, setVisible] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame, timer;
    if (show) {
      setMounted(true);
      frame = requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
      timer = setTimeout(() => setMounted(false), reduced ? 0 : 150);
    }
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [show]);
  return { mounted, visible };
}
