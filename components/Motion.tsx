"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function MotionRoot() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const updateBar = () => {
      raf = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateBar);
    };
    updateBar();
    const introRaf = requestAnimationFrame(updateBar);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    let scanRaf = 0;

    if (!reduce && "IntersectionObserver" in window) {
      const targets = () =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in), [data-stagger]:not(.is-in)"));
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
      );
      const scan = () => targets().forEach((el) => io?.observe(el));
      scan();
      mo = new MutationObserver(() => {
        if (scanRaf) return;
        scanRaf = requestAnimationFrame(() => {
          scanRaf = 0;
          scan();
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(introRaf);
      if (scanRaf) cancelAnimationFrame(scanRaf);
      io?.disconnect();
      mo?.disconnect();
    };
  }, [pathname]);

  return <div className="scroll-progress" aria-hidden="true" ref={barRef} />;
}
