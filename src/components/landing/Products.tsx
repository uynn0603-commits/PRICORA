import Image from "next/image";
import Link from "next/link";
import { CheckList } from "@/components/landing/CheckList";

const GALLERY = [
  "Gallery ảnh trực tuyến",
  "Nhiều giao diện album",
  "Ảnh yêu thích",
  "Yêu cầu chỉnh sửa",
  "Tải ảnh và ZIP",
  "Mật khẩu và thời hạn xem",
  "Tùy chỉnh ảnh bìa",
];

const INVITATION = [
  "Nhiều mẫu thiệp cưới",
  "Lấy ảnh từ album",
  "Tùy chỉnh bố cục ảnh",
  "Nhạc nền",
  "Bản đồ và lịch cưới",
  "Guestbook",
  "Chia sẻ qua Zalo và Facebook",
];

const TEMPLATES = [
  { src: "/landing/invite-golden.webp", alt: "Thiệp cưới mẫu Golden Letter" },
  { src: "/landing/invite-burgundy.webp", alt: "Thiệp cưới mẫu Vintage Burgundy" },
  { src: "/landing/invite-hoa-ban.webp", alt: "Thiệp cưới mẫu Hoa ban trắng" },
];

export function Products() {
  return (
    <section className="ld-section is-joined" id="tinh-nang">
      <div className="ld-wrap">
        <h2 className="ld-title ld-reveal">Hai công cụ. Một trải nghiệm hoàn chỉnh.</h2>
        <article className="ld-product ld-reveal" id="gallery">
          <div className="ld-copy">
            <p className="ld-kicker">ONLINE GALLERY</p>
            <h3>Album ảnh xứng đáng với từng khoảnh khắc.</h3>
            <p>Tạo gallery riêng cho từng khách hàng. Chia sẻ album, cho phép khách lựa chọn ảnh và gửi yêu cầu chỉnh sửa ngay trên nền tảng.</p>
            <CheckList items={GALLERY} />
            <Link href="/#chi-tiet" className="ld-btn ld-btn-line">Khám phá Online Gallery</Link>
          </div>
          <div className="ld-window">
            <Image
              src="/landing/album-selection.webp"
              alt="Khách xem album cưới, chọn ảnh yêu thích và gửi yêu cầu sửa cho studio"
              width={1800}
              height={1153}
              sizes="(max-width: 959px) 100vw, 760px"
            />
          </div>
        </article>
        <article className="ld-product is-invite ld-reveal" id="thiep">
          <div className="ld-copy">
            <p className="ld-kicker">WEDDING INVITATION</p>
            <h3>Mỗi tấm thiệp là một câu chuyện riêng.</h3>
            <p>Tạo thiệp cưới trực tuyến từ chính bộ ảnh cưới của khách hàng. Tùy chỉnh giao diện, âm nhạc và những thông tin quan trọng của ngày trọng đại.</p>
            <CheckList items={INVITATION} />
            <Link href="/mau-thiep" className="ld-btn ld-btn-line">Khám phá Wedding Invitation</Link>
          </div>
          <div className="ld-fan">
            {TEMPLATES.map((template) => (
              <div key={template.src} className="ld-phone">
                <Image src={template.src} alt={template.alt} width={640} height={1229} sizes="(max-width: 959px) 30vw, 200px" />
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
