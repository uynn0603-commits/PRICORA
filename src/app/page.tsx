import type { Metadata } from "next";
import { Features } from "@/components/landing/Features";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LandingProvider } from "@/components/landing/LandingProvider";
import { Pricing } from "@/components/landing/Pricing";
import { ProblemSolution } from "@/components/landing/ProblemSolution";
import { Products } from "@/components/landing/Products";
import { TrustFAQ } from "@/components/landing/TrustFAQ";
import "@/components/landing/landing.css";

const title = "PICORA – Nền tảng giao album ảnh và tạo thiệp cưới cho studio";
const description = "PICORA giúp studio giao album ảnh online, quản lý lựa chọn ảnh và tạo thiệp cưới trực tuyến mang thương hiệu riêng.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://picora.vn" },
  openGraph: { title, description, url: "https://picora.vn", siteName: "PICORA", locale: "vi_VN", type: "website" },
};

export default function HomePage() {
  return (
    <LandingProvider>
      <div className="landing">
        <Header />
        <main>
          <Hero />
          <ProblemSolution />
          <Products />
          <HowItWorks />
          <Features />
          <Pricing />
          <TrustFAQ />
          <FinalCTA />
        </main>
        <Footer />
      </div>
    </LandingProvider>
  );
}
