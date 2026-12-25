const STEPS = [
  { index: "01", title: "Upload", body: "Đưa bộ ảnh của khách hàng lên PICORA." },
  { index: "02", title: "Create", body: "Tạo album hoặc thiết kế thiệp cưới." },
  { index: "03", title: "Share", body: "Gửi link riêng cho khách hàng." },
  { index: "04", title: "Deliver", body: "Khách xem ảnh, lựa chọn và nhận sản phẩm hoàn thiện." },
];

export function HowItWorks() {
  return (
    <section className="ld-section is-deep" id="cach-hoat-dong">
      <div className="ld-wrap">
        <h2 className="ld-title ld-reveal">Đơn giản hóa quy trình bàn giao sản phẩm.</h2>
        <ol className="ld-steps">
          {STEPS.map((step) => (
            <li key={step.index} className="ld-step ld-reveal">
              <span className="ld-step-index">{step.index}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
