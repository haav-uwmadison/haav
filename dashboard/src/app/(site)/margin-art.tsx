"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { LEFT_SCENES, RIGHT_SCENES } from "./margin-scenes";

// Fixed schematics in the side margins that change as the page scrolls: each scene fades in as the reader reaches
// its share of the page. Scroll progress is written to CSS variables (no React re-render per frame); globals.css
// turns them into opacity, draw-in, drift, the sweeping chart cursors and the planing-hull trim. Hidden where there is
// no margin to fill. Scene i on the left and on the right share a scroll position, so the two sides tell one story:
// the sim's models on the way down, the hull's assembly at the bottom.
// Only the long home page scrolls through the scenes; short pages would sweep them far too fast, so they hold the first.

if (LEFT_SCENES.length !== RIGHT_SCENES.length) throw new Error("margin scenes: the two sides need the same number of scenes");
const COUNT = LEFT_SCENES.length;
const SPAN = 1 / (COUNT - 1);
const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function MarginArt() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const scrolls = pathname === "/";

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const apply = (p: number) => {
      el.style.setProperty("--p", p.toFixed(4));
      for (let i = 0; i < COUNT; i++) {
        const c = i * SPAN;
        // Full strength within 0.38 spans of the scene's centre, gone by 0.5: one scene fades out completely before the
        // next fades in, so two busy charts are never stacked on top of each other.
        el.style.setProperty(`--o${i}`, clamp((0.5 * SPAN - Math.abs(p - c)) / (0.12 * SPAN)).toFixed(3));
        el.style.setProperty(`--k${i}`, clamp((p - (c - SPAN / 2)) / SPAN).toFixed(3));
      }
    };
    const update = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      apply(range > 0 ? clamp(window.scrollY / range) : 0);
    };
    if (!scrolls) {
      apply(0);
      return;
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const resize = new ResizeObserver(queue);
    resize.observe(document.body);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      resize.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [scrolls]);

  const side = (scenes: typeof LEFT_SCENES, edge: "left" | "right") => (
    <div className={`absolute inset-y-0 w-[calc((100%-42rem)/2)] ${edge === "left" ? "left-0" : "right-0"}`}>
      {scenes.map((Scene, i) => (
        <svg
          key={i}
          className={`ma-s ma-s${i}`}
          viewBox="0 0 300 900"
          preserveAspectRatio="xMidYMid meet"
          style={{ "--c": (i * SPAN).toFixed(4), "--o": `var(--o${i}, ${i === 0 ? 1 : 0})`, "--k": `var(--k${i}, 0)` } as CSSProperties}
        >
          <Scene />
        </svg>
      ))}
      <div className={`ma-rail ${edge === "left" ? "left-4" : "right-4"}`}>
        {scenes.map((_, i) => <i key={i} style={{ "--o": `var(--o${i}, ${i === 0 ? 1 : 0})` } as CSSProperties} />)}
      </div>
    </div>
  );

  return (
    <div ref={root} aria-hidden="true" className="ma pointer-events-none fixed inset-0 -z-10 hidden xl:block">
      {side(LEFT_SCENES, "left")}
      {side(RIGHT_SCENES, "right")}
    </div>
  );
}
