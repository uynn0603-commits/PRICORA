import { Plus } from "lucide-react";

const QUESTIONS = [
  ["PICORA phù hợp với những studio nào?", "PICORA phù hợp với studio ảnh cưới, studio ảnh cá nhân và những đơn vị cung cấp dịch vụ nhiếp ảnh."],
  ["Có cần biết lập trình để sử dụng PICORA không?", "Không. Studio có thể quản lý album và thiệp thông qua giao diện quản trị."],
  ["Khách hàng có cần đăng ký tài khoản không?", "Khách hàng có thể truy cập album và thiệp qua đường link được studio chia sẻ, tùy theo thiết lập bảo mật."],
  ["Album có thể đặt mật khẩu không?", "Có. Studio có thể thiết lập mật khẩu và thời hạn truy cập cho album."],
  ["Ảnh được lưu trữ trong bao lâu?", "Thời hạn lưu trữ phụ thuộc vào gói dịch vụ và chính sách lưu trữ của PICORA."],
  ["Tôi có thể sử dụng logo riêng không?", "Có. PICORA hỗ trợ tùy chỉnh thương hiệu theo gói dịch vụ."],
  ["Tôi có thể nâng cấp gói dịch vụ không?", "Có. Studio có thể lựa chọn nâng cấp gói khi cần thêm dung lượng và tính năng."],
] as const;

export function TrustFAQ() {
  return (
    <section className="ld-section" id="faq">
      <div className="ld-wrap ld-faq-grid">
        <div className="ld-faq-intro ld-reveal">
          <h2 className="ld-title">Được xây dựng dành riêng cho studio ảnh.</h2>
          <p className="ld-lead">
            PICORA tập trung vào trải nghiệm bàn giao sản phẩm, giúp studio kết nối album ảnh, thiệp cưới và thương hiệu trong cùng một không gian.
          </p>
        </div>
        <div className="ld-faq">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="ld-reveal">
              <summary>
                {question}
                <Plus size={20} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
