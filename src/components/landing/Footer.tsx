import Link from "next/link";
import { DemoButton, LoginLink } from "@/components/landing/actions";
import { LogoLockup } from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="ld-footer">
      <div className="ld-wrap ld-footer-grid">
        <div>
          <LogoLockup mono size={28} />
          <p className="ld-micro">Every moment, beautifully delivered.</p>
        </div>
        <div>
          <h2>Sản phẩm</h2>
          <Link href="/#gallery">Online Gallery</Link>
          <Link href="/#thiep">Wedding Invitation</Link>
          <Link href="/#bang-gia">Bảng giá</Link>
        </div>
        <div>
          <h2>Hỗ trợ</h2>
          <Link href="/#cach-hoat-dong">Hướng dẫn sử dụng</Link>
          <DemoButton>Liên hệ</DemoButton>
          <Link href="/#faq">FAQ</Link>
        </div>
        <div>
          <h2>Tài khoản</h2>
          <LoginLink>Đăng nhập</LoginLink>
          <Link href="/signup">Đăng ký</Link>
        </div>
        <div>
          <h2>Pháp lý</h2>
          <Link href="/dieu-khoan">Điều khoản sử dụng</Link>
          <Link href="/bao-mat">Chính sách bảo mật</Link>
        </div>
      </div>
      <p className="ld-wrap ld-legal">© 2026 PICORA. All rights reserved.</p>
    </footer>
  );
}
