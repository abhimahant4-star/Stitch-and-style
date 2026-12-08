"use client";

import { useEffect, useState } from "react";

export type Capabilities = {
  ready: boolean;
  reducedMotion: boolean;
  finePointer: boolean;
  desktop: boolean;
  webgl: boolean;
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Device/user-preference checks used to decide which effects to enable. Starts conservative (all off) to keep SSR output static. */
export function useCapabilities(): Capabilities {
  const [caps, setCaps] = useState<Capabilities>({ ready: false, reducedMotion: true, finePointer: false, desktop: false, webgl: false });

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fp = window.matchMedia("(hover: hover) and (pointer: fine)");
    const dk = window.matchMedia("(min-width: 1024px)");
    const update = () =>
      setCaps((prev) => ({
        ready: true,
        reducedMotion: rm.matches,
        finePointer: fp.matches,
        desktop: dk.matches,
        webgl: prev.ready ? prev.webgl : hasWebGL(),
      }));
    update();
    rm.addEventListener("change", update);
    fp.addEventListener("change", update);
    dk.addEventListener("change", update);
    return () => {
      rm.removeEventListener("change", update);
      fp.removeEventListener("change", update);
      dk.removeEventListener("change", update);
    };
  }, []);

  return caps;
}
