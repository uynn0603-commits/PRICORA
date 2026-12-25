"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BROKEN_IMAGE } from "@/lib/media";
import { closeTransient } from "@/lib/overlay";
import { applyColorMode, initColorModeListener, isColorModeRoute, isMarketingRoute } from "@/lib/color-mode";
import { applyBrand, getSettings, hydrate, studioBySlug } from "@/lib/store";
import { closeLightbox, LightboxHost } from "./gallery/PhotoLightbox";
import { OverlayHost } from "./ui/OverlayHost";

// Pages read the store synchronously, so nothing renders until the browser has loaded
// the signed-in account from the API.
export function ClientRoot({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    void hydrate().then(() => {
      if (isColorModeRoute(location.pathname)) {
        applyColorMode();
        if (!isMarketingRoute(location.pathname)) applyBrand(getSettings());
      } else {
        document.documentElement.classList.remove("dark");
        document.documentElement.style.colorScheme = "light";
        if (new URLSearchParams(location.search).get("embed") === "1") {
          const slug = new URLSearchParams(location.search).get("studioSlug")?.trim() || "";
          applyBrand(studioBySlug(slug)?.settings ?? getSettings());
        }
      }
      setMounted(true);
    });
    const onError = (event: Event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallback === "1") return;
      image.dataset.fallback = "1";
      image.src = BROKEN_IMAGE;
    };
    document.addEventListener("error", onError, true);
    return () => document.removeEventListener("error", onError, true);
  }, []);

  useEffect(() => {
    closeTransient();
    closeLightbox();
    document.documentElement.classList.toggle("is-embedded", new URLSearchParams(location.search).get("embed") === "1");
    if (isColorModeRoute(pathname)) {
      applyColorMode();
      if (!isMarketingRoute(pathname)) applyBrand(getSettings());
      return initColorModeListener();
    }
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "light";
    if (new URLSearchParams(location.search).get("embed") === "1") {
      const slug = new URLSearchParams(location.search).get("studioSlug")?.trim() || "";
      applyBrand(studioBySlug(slug)?.settings ?? getSettings());
    }
    return undefined;
  }, [pathname]);

  const immediate = pathname === "/" || pathname === "/dieu-khoan" || pathname === "/bao-mat";
  if (!mounted && !immediate) return null;
  return (
    <>
      <Suspense fallback={null}>{children}</Suspense>
      {mounted ? <OverlayHost /> : null}
      {mounted ? <LightboxHost /> : null}
    </>
  );
}
