import type { Metadata } from "next";
import Link from "next/link";
import { LandingThemeToggle } from "@/components/landing/LandingThemeToggle";
import { LogoLockup } from "@/components/ui/Logo";
import "@/components/landing/landing.css";

export const metadata: Metadata = {
  title: "Chính sách bảo mật · PICORA",
  description: "Cách PICORA dùng dữ liệu tài khoản studio, album và thiệp cưới.",
  alternates: { canonical: "https://picora.vn/bao-mat" },
};

export default function PrivacyPage() {
  return (
    <main className="landing">
      <article className="ld-wrap" style={{ padding: "48px 0 80px", maxWidth: 760 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <Link href="/" aria-label="Về trang chủ"><LogoLockup mono size={30} /></Link>
          <LandingThemeToggle />
        </div>
        <h1 style={{ marginTop: 28, fontSize: 40 }}>Chính sách bảo mật</h1>
        <p className="ld-lead">
          PICORA lưu thông tin tài khoản studio, album, ảnh, thiệp và yêu cầu đặt lịch demo để vận hành sản phẩm. Mật khẩu tài khoản được lưu dưới dạng băm, không lưu dạng đọc được.
        </p>
        <p className="ld-lead">
          Studio có thể đặt mật khẩu cho album. Khách chỉ xem nội dung khi có link và, nếu studio bật, mật khẩu đó. Ảnh và thiệp được dùng để hiển thị cho khách mà studio chia sẻ.
        </p>
        <p className="ld-micro">Trang này mô tả cách dữ liệu được dùng trong sản phẩm hiện tại, không phải văn bản pháp lý đầy đủ.</p>
      </article>
    </main>
  );
}
