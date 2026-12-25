"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanding } from "@/components/landing/LandingProvider";
import { signupHref, trackLanding } from "@/lib/landing";
import { getSession } from "@/lib/store";
import { useStore } from "@/lib/use-store";

function studioHome() {
  const session = getSession();
  if (!session) return null;
  return session.studioId ? "/admin" : "/platform";
}

export function SignupLink({ className, children, source }: { className?: string; children: ReactNode; source: string }) {
  useStore();
  const home = studioHome();
  return (
    <Link
      href={home || "/signup"}
      className={className}
      onClick={() => trackLanding(home ? "click_login" : "click_signup", { source })}
    >
      {home ? "Vào studio" : children}
    </Link>
  );
}

export function LoginLink({ className, children }: { className?: string; children: ReactNode }) {
  useStore();
  const home = studioHome();
  return (
    <Link href={home || "/login"} className={className} onClick={() => trackLanding("click_login")}>
      {home ? "Vào studio" : children}
    </Link>
  );
}

export function DemoButton({ className, children }: { className?: string; children: ReactNode }) {
  const { openDemo } = useLanding();
  return (
    <button type="button" className={className} onClick={openDemo}>
      {children}
    </button>
  );
}

export function PlanLink({ planId, className, children }: { planId: string; className?: string; children: ReactNode }) {
  useStore();
  const home = studioHome();
  const href = home ? "/admin/settings?tab=plan" : signupHref(planId);
  return (
    <Link href={href} className={className} onClick={() => trackLanding("click_pricing", { plan: planId })}>
      {children}
    </Link>
  );
}
