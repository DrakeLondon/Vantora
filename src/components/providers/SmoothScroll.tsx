"use client";

import { useEffect } from "react";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let rafId: number;
    // Dynamically import Lenis so it never runs during SSR/prerender
    import("lenis").then(({ default: Lenis }) => {
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });

      function raf(time: number) {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      }
      rafId = requestAnimationFrame(raf);

      // Store cleanup ref on the module-level variable below
      cleanupRef = () => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
      };
    });

    let cleanupRef: (() => void) | null = null;
    return () => cleanupRef?.();
  }, []);

  return <>{children}</>;
}
