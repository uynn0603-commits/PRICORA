import Image from "next/image";
import { DemoButton, SignupLink } from "@/components/landing/actions";

export function FinalCTA() {
  return (
    <section className="ld-section is-joined">
      <div className="ld-wrap">
        <div className="ld-final ld-reveal">
          <div>
            <h2>Hãy để mỗi lần bàn giao trở thành một trải nghiệm đáng nhớ.</h2>
            <p className="ld-lead">Bắt đầu sử dụng PICORA để nâng cấp cách studio giao album và tạo thiệp cưới cho khách hàng.</p>
            <div className="ld-actions">
              <SignupLink className="ld-btn is-large ld-btn-spark" source="final">
                Bắt đầu miễn phí
              </SignupLink>
              <DemoButton className="ld-btn is-large ld-btn-onDeep">Đặt lịch demo</DemoButton>
            </div>
          </div>
          <div className="ld-window">
            <Image src="/landing/album-cover.webp" alt="Trang mở đầu một album cưới trên PICORA" width={1600} height={1025} sizes="(max-width: 959px) 100vw, 700px" />
          </div>
        </div>
      </div>
    </section>
  );
}
