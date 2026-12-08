/**
 * Soft, living backdrop for the light (ivory) sections of the public site.
 * Pure CSS/SVG — no JavaScript, GPU-friendly transforms only. Dark sections paint over it.
 */

function SewingButton({ className, holes = 4 }: { className: string; holes?: 2 | 4 }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className}>
      <circle cx="20" cy="20" r="18" fill="currentColor" opacity="0.18" />
      <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
      <circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
      {holes === 4 ? (
        <g fill="currentColor" opacity="0.6">
          <circle cx="16" cy="16" r="1.8" />
          <circle cx="24" cy="16" r="1.8" />
          <circle cx="16" cy="24" r="1.8" />
          <circle cx="24" cy="24" r="1.8" />
        </g>
      ) : (
        <g fill="currentColor" opacity="0.6">
          <circle cx="16" cy="20" r="1.9" />
          <circle cx="24" cy="20" r="1.9" />
        </g>
      )}
    </svg>
  );
}

export function AmbientBackground() {
  return (
    <div aria-hidden className="ambient pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Drifting silk glows */}
      <div className="ambient-glow ambient-glow-1" />
      <div className="ambient-glow ambient-glow-2" />
      <div className="ambient-glow ambient-glow-3" />

      {/* Faint woven-fabric texture */}
      <div className="ambient-weave absolute inset-0" />

      {/* Running stitch threads along the edges */}
      <svg className="absolute inset-y-0 left-0 hidden h-full w-40 md:block" viewBox="0 0 160 1000" preserveAspectRatio="none">
        <path className="ambient-stitch" d="M40 -20 C 120 150, -20 300, 70 480 S 20 800, 90 1020" />
      </svg>
      <svg className="absolute inset-y-0 right-0 hidden h-full w-40 md:block" viewBox="0 0 160 1000" preserveAspectRatio="none">
        <path className="ambient-stitch ambient-stitch-rev" d="M120 -20 C 30 200, 170 380, 80 560 S 140 860, 60 1020" />
      </svg>

      {/* Floating sewing buttons */}
      <SewingButton className="ambient-float ambient-float-1 absolute left-[6%] top-[22%] size-9 text-gold-500" />
      <SewingButton className="ambient-float ambient-float-2 absolute right-[8%] top-[38%] size-12 text-rose-400" holes={2} />
      <SewingButton className="ambient-float ambient-float-3 absolute bottom-[14%] left-[12%] size-7 text-burgundy-400" />
      <SewingButton className="ambient-float ambient-float-4 absolute bottom-[26%] right-[16%] hidden size-8 text-gold-400 md:block" holes={2} />
    </div>
  );
}
