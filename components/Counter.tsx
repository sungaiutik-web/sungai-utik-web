"use client";

import { useEffect, useRef, useState } from "react";

const isCountable = (value: string) => {
  const clean = value.trim();
  if (!/^\d{1,3}(\.\d{3})+$|^\d+$/.test(clean)) return false;
  if (/^(19|20)\d{2}$/.test(clean)) return false;
  return Number(clean.replace(/\./g, "")) >= 10;
};

export default function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isCountable(value)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = Number(value.replace(/\./g, ""));
    let raf = 0;
    let started = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        io.disconnect();
        const begin = performance.now();
        const duration = 1100;
        const tick = (now: number) => {
          const p = Math.min(1, (now - begin) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplay(Math.round(target * eased).toLocaleString("id-ID"));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {display ?? value}
    </span>
  );
}
