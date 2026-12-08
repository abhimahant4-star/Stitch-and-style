import type { ReactNode } from "react";

/**
 * Re-mounts on every public navigation. A burgundy curtain lifts away to reveal the new page
 * (pure CSS, so it never leaves the page covered if JavaScript is slow).
 */
export default function WebsiteTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-curtain pointer-events-none fixed inset-0 z-[90] bg-burgundy-950">
        <span className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
      </div>
      {children}
    </>
  );
}
