import { Images, MessageSquare, Palette } from "lucide-react";

const ITEMS = [
  {
    icon: Images,
    title: "Giao ảnh phân tán",
    body: "Gửi hàng trăm tấm ảnh qua nhiều nền tảng khiến khách hàng khó tìm kiếm và quản lý.",
  },
  {
    icon: MessageSquare,
    title: "Trao đổi chỉnh sửa thiếu tập trung",
    body: "Yêu cầu chỉnh sửa qua tin nhắn dễ thất lạc và khó theo dõi tiến độ.",
  },
  {
    icon: Palette,
    title: "Thiếu trải nghiệm thương hiệu",
    body: "Album và thiệp cưới chưa có sự đồng bộ với hình ảnh chuyên nghiệp của studio.",
  },
];

export function ProblemSolution() {
  return (
    <section className="ld-section">
      <div className="ld-wrap">
        <h2 className="ld-title ld-reveal" style={{ maxWidth: 780 }}>
          Một quy trình chuyên nghiệp không nên bị chia nhỏ trên nhiều nền tảng.
        </h2>
        <div className="ld-grid-3">
          {ITEMS.map((item) => (
            <article key={item.title} className="ld-problem ld-reveal">
              <item.icon size={28} strokeWidth={1.75} aria-hidden="true" />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <p className="ld-solution ld-reveal">PICORA đưa toàn bộ trải nghiệm giao ảnh và thiệp cưới về một nền tảng duy nhất.</p>
      </div>
    </section>
  );
}
