import Image from "next/image";
import { Images, Mail, Pencil, Users } from "lucide-react";

const FEATURES = [
  { icon: Images, title: "Online Gallery", body: "Giao album ảnh qua đường link riêng." },
  { icon: Pencil, title: "Photo Revision", body: "Theo dõi yêu cầu chỉnh sửa ảnh." },
  { icon: Mail, title: "Wedding Invitation", body: "Tạo thiệp cưới online từ bộ ảnh của khách." },
  { icon: Users, title: "Studio Workspace", body: "Quản lý thành viên và phân quyền." },
];

export function Features() {
  return (
    <section className="ld-section" id="chi-tiet" aria-labelledby="feature-title">
      <div className="ld-wrap">
        <h2 id="feature-title" className="ld-title ld-reveal" style={{ maxWidth: 720 }}>
          Mọi thứ studio cần để giao sản phẩm chuyên nghiệp hơn.
        </h2>
        <div className="ld-bento">
          <article className="ld-feature is-wide ld-reveal">
            <div className="ld-visual is-photo">
              <Image src="/landing/photo-select.webp" alt="Hai ảnh trong album, mỗi ảnh có nút yêu thích và nút yêu cầu sửa" width={1500} height={650} sizes="(max-width: 719px) 160vw, 600px" />
            </div>
            <h3>Photo Selection</h3>
            <p>Khách hàng lựa chọn và đánh dấu ảnh yêu thích.</p>
          </article>
          <article className="ld-feature is-wide ld-reveal">
            <div className="ld-visual is-brand">
              <Image src="/landing/brand-minh-khoa.webp" alt="Đầu trang album mang tên Minh Khoa Studio" width={860} height={126} sizes="(max-width: 719px) 100vw, 560px" />
              <Image src="/landing/brand-lumiere.webp" alt="Đầu trang album mang tên Lumiere Wedding" width={860} height={126} sizes="(max-width: 719px) 100vw, 560px" />
            </div>
            <h3>Studio Branding</h3>
            <p>Cá nhân hóa logo, màu sắc và thương hiệu.</p>
          </article>
          {FEATURES.map((feature) => (
            <article key={feature.title} className="ld-feature ld-reveal">
              <span className="ld-icon"><feature.icon size={20} aria-hidden="true" /></span>
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
