import { formatBytes } from "@/lib/format";
import { formatPrice, limitLabel, PLANS } from "@/lib/plans";
import type { Plan } from "@/lib/types";

export const LANDING_PLANS = PLANS;

export interface LandingOffer {
  id: string;
  name: string;
  priceLabel: string;
  description: string;
  popular: boolean;
  cta: string;
  features: string[];
}

function offerFeatures(plan: Plan): string[] {
  return [
    limitLabel(plan.members, "thành viên"),
    plan.albums == null ? "Không giới hạn album" : `${plan.albums} album`,
    plan.invitations == null ? "Không giới hạn thiệp" : `${plan.invitations} thiệp`,
    `${formatBytes(plan.storage)} dung lượng`,
    plan.id === "free" ? "Thiệp hiện dòng thương hiệu PICORA" : "Ẩn dòng thương hiệu PICORA trên thiệp",
  ];
}

export function landingOffers(): LandingOffer[] {
  return PLANS.map((plan) => ({
    id: plan.id,
    name: plan.name,
    priceLabel: plan.price ? formatPrice(plan.price) : "0đ/tháng",
    description: plan.description,
    popular: plan.id === "pro",
    cta: plan.id === "free" ? "Bắt đầu miễn phí" : `Chọn ${plan.name}`,
    features: offerFeatures(plan),
  }));
}

export function signupHref(planId: string): string {
  return planId === "free" ? "/signup" : `/signup?plan=${encodeURIComponent(planId)}`;
}

/** Local hook for a future analytics script. Does not send data anywhere. */
export function trackLanding(name: string, detail?: Record<string, string>) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("picora-landing", { detail: { name, ...detail } }));
}
