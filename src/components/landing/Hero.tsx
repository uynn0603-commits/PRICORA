import Image from "next/image";
import { DemoButton, SignupLink } from "@/components/landing/actions";

export function Hero() {
  return (
    <section className="ld-hero">
      <div className="ld-wrap ld-hero-copy">
        <p className="ld-kicker">THE PLATFORM FOR PHOTOGRAPHY STUDIOS</p>
        <h1>
          <span>Giao album chuyên nghiệp.</span> <span>Tạo thiệp cưới ấn tượng.</span>
        </h1>
        <p className="ld-sub">Tất cả trong một nền tảng dành cho studio ảnh.</p>
        <p className="ld-lead">
          PICORA giúp studio giao album trực tuyến, khách hàng chọn ảnh yêu thích, gửi yêu cầu chỉnh sửa và tạo thiệp cưới mang dấu ấn riêng.
        </p>
        <div className="ld-actions">
          <SignupLink className="ld-btn is-large ld-btn-primary" source="hero">
            Dùng thử miễn phí
          </SignupLink>
          <DemoButton className="ld-btn is-large ld-btn-line">Xem bản demo</DemoButton>
        </div>
        <p className="ld-micro">Không cần thẻ thanh toán. Bắt đầu chỉ trong vài phút.</p>
      </div>
      <div className="ld-stage">
        <div className="ld-window">
          <Image
            src="/landing/album-grid.webp"
            alt="Album cưới trên PICORA với lưới ảnh và nút tải tất cả"
            width={2000}
            height={1281}
            sizes="(max-width: 719px) 100vw, 940px"
            loading="eager"
            fetchPriority="high"
          />
        </div>
        <div className="ld-phone is-left">
          <Image src="/landing/invite-hoa-ban.webp" alt="Thiệp cưới mẫu Hoa ban trắng" width={640} height={1229} sizes="(max-width: 719px) 36vw, 220px" loading="eager" />
        </div>
        <div className="ld-phone is-right">
          <Image src="/landing/invite-burgundy.webp" alt="Thiệp cưới mẫu Vintage Burgundy" width={640} height={1229} sizes="(max-width: 719px) 36vw, 220px" loading="eager" />
        </div>
      </div>
      <p className="ld-caption">Giao diện thật của PICORA, hiển thị với dữ liệu demo.</p>
    </section>
  );
}
