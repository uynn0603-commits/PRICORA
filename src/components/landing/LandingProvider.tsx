"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DemoModal } from "@/components/landing/DemoModal";
import { trackLanding } from "@/lib/landing";

const LandingContext = createContext<{ openDemo: () => void } | null>(null);

export function useLanding() {
  const value = useContext(LandingContext);
  if (!value) throw new Error("Landing actions are only available on the landing page.");
  return value;
}

export function LandingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    trackLanding("landing_view");
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".landing");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = [...root.querySelectorAll<HTMLElement>(".ld-reveal")];
    const show = (el: Element) => el.classList.add("is-in");
    const fold = window.innerHeight * 0.92;
    const pending: HTMLElement[] = [];
    for (const node of nodes) {
      if (node.getBoundingClientRect().top < fold) show(node);
      else pending.push(node);
    }
    root.classList.add("is-on");
    if (!pending.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target);
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -12% 0px" },
    );
    pending.forEach((node) => io.observe(node));
    return () => io.disconnect();
  }, []);

  const openDemo = () => {
    trackLanding("click_demo");
    setOpen(true);
  };

  return (
    <LandingContext.Provider value={{ openDemo }}>
      {children}
      {open ? <DemoModal onClose={() => setOpen(false)} /> : null}
    </LandingContext.Provider>
  );
}
