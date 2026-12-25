import type { Metadata } from "next";
import Link from "next/link";
import { LandingThemeToggle } from "@/components/landing/LandingThemeToggle";
import { LogoLockup } from "@/components/ui/Logo";
import { formatBytes } from "@/lib/format";
import { getPlanById } from "@/lib/plans";
import "@/components/landing/landing.css";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng · PICORA",
  description: "Điều khoản sử dụng PICORA dành cho studio ảnh.",
  alternates: { canonical: "https://picora.vn/dieu-khoan" },
};

export default function TermsPage() {
  const free = getPlanById("free");
  return (
    <main className="landing">
      <article className="ld-wrap" style={{ padding: "48px 0 80px", maxWidth: 760 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <Link href="/" aria-label="Về trang chủ"><LogoLockup mono size={30} /></Link>
          <LandingThemeToggle />
        </div>
        <h1 style={{ marginTop: 28, fontSize: 40 }}>Điều khoản sử dụng</h1>
        <p className="ld-lead">
          PICORA là nền tảng để studio tạo album ảnh và thiệp cưới, rồi chia sẻ bằng đường link. Tài khoản studio do chủ studio đăng ký và quản lý.
        </p>
        <p className="ld-lead">
          Gói miễn phí hiện gồm {formatBytes(free.storage)} dung lượng, {free.albums} album, {free.invitations} thiệp và {free.members} thành viên. Hạn mức các gói trả phí nằm ở bảng giá trên trang chủ và trong phần Gói dịch vụ của studio.
        </p>
        <p className="ld-lead">Khách của studio mở album hoặc thiệp bằng link được chia sẻ, không cần tự tạo tài khoản PICORA.</p>
        <p className="ld-micro">Trang này mô tả cách sản phẩm đang hoạt động. Đây chưa phải hợp đồng pháp lý đầy đủ.</p>
      </article>
    </main>
  );
}
