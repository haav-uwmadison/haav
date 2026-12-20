"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// The id of the home page's big HAAV wordmark. While it's on screen the header's small one would repeat it, so the
// header hides its copy on the home page and fades it in once the big one scrolls out of view. Other pages always show it.
const HERO_WORDMARK_ID = "hero-wordmark"; // set on the h1 in page.tsx

export function HeaderWordmark() {
  const pathname = usePathname();
  const [heroInView, setHeroInView] = useState(true);
  const hidden = pathname === "/" && heroInView;

  useEffect(() => {
    const hero = pathname === "/" ? document.getElementById(HERO_WORDMARK_ID) : null;
    if (!hero) return;
    // The header is sticky, so count the hero as gone once it slides under it.
    const io = new IntersectionObserver(([e]) => setHeroInView(e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, [pathname]);

  return (
    <Link
      href="/"
      aria-label="Haav, home"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={`-mx-2 inline-flex min-h-11 items-center px-2 transition-opacity duration-300 motion-reduce:transition-none ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <span className="wordmark text-xl">Haav</span>
    </Link>
  );
}
