# Đặc tả: Quản trị nền tảng

Nguồn: PICORA. Use case UC-38 đến UC-43.

Chỉ tài khoản được đánh dấu quản trị nền tảng vào `/platform`. Người khác nhận lỗi "Chỉ quản trị nền tảng mới truy cập được." Đăng nhập của quản trị nền tảng không gắn sẵn một studio. Từ đây có thể tạo studio, khóa studio, cấu hình tiền và các tài nguyên dùng chung.

## UC-38 — Xem và tạo studio

**Màn hình:** `/platform`.

**Luồng xem:** Danh sách studio gồm tên, địa chỉ, gói và hạn gói.

**Luồng tạo:**

1. Nhập tên studio, địa chỉ studio, gói ban đầu, và chủ studio.
2. Chủ studio là một email đã có tài khoản, hoặc một tài khoản mới với họ tên và mật khẩu.
3. Hệ thống tạo studio, gán người đó làm chủ studio.
4. Gói trả phí nhận hạn là 00:00 ngày đầu tháng dương lịch tiếp theo theo giờ Việt Nam. Gói Miễn phí không có ngày hết hạn.

Địa chỉ studio chịu cùng quy tắc slug như lúc khách tự đăng ký: ít nhất 3 ký tự, duy nhất, không dùng slug dành riêng.

**Kết quả:** Studio mới xuất hiện trong danh sách và chủ studio đăng nhập được.

## UC-39 — Khóa hoặc mở studio

**Luồng:** Đặt trạng thái studio thành đang hoạt động hoặc tạm khóa.

**Hệ quả khi tạm khóa:**

- Thành viên không đăng nhập vào studio đó. Nếu mọi studio của họ đều bị khóa, đăng nhập bị từ chối.
- Phiên đang chọn studio bị khóa không thao tác quản trị được.
- Khách không xem album của studio.
- Thiệp đã xuất bản không còn nhận lời chúc và không còn là bản công khai.

**Hệ quả khi mở lại:** Đăng nhập, album đã xuất bản còn hạn, và thiệp đã xuất bản hoạt động trở lại.

**Từ chối:** Trạng thái khác hai giá trị trên: "Trạng thái không hợp lệ." Không tìm thấy studio: "Không tìm thấy studio."

## UC-40 — Cấu hình tài khoản nhận tiền

**Dữ liệu:**

| Trường | Ràng buộc |
| --- | --- |
| Ngân hàng | Bắt buộc. Chọn trong danh sách ngân hàng VietQR, lưu bằng mã như `VCB`, `TCB`, `MB` |
| Số tài khoản | Bắt buộc, 4 đến 32 ký tự chữ hoặc số, bỏ khoảng trắng |
| Tên chủ tài khoản | Bắt buộc, tối đa 120 ký tự, lưu dạng chữ in hoa |
| Tiền tố nội dung chuyển khoản | Tối đa 16 ký tự chữ hoặc số. Trống thì dùng `PICORA` |

**Luồng:** Lưu một cấu hình dùng chung cho mọi studio. VietQR ở màn gói dịch vụ của studio dựng từ cấu hình này, kèm số tiền và nội dung chuyển khoản.

**Từ chối:**

- Thiếu ngân hàng: "Vui lòng chọn ngân hàng."
- Số tài khoản sai: "Số tài khoản không hợp lệ."
- Thiếu tên chủ tài khoản: "Vui lòng nhập tên chủ tài khoản."

**Kết quả:** Yêu cầu thanh toán mới chỉ gửi được sau khi cấu hình này đủ ngân hàng và số tài khoản.

## UC-41 — Duyệt hoặc từ chối thanh toán

**Màn hình:** Phần thanh toán của `/platform`. Danh sách tối đa 200 yêu cầu, yêu cầu chờ xếp trước.

**Luồng duyệt:**

1. Mở yêu cầu đang chờ, xem studio, người gửi, gói đích, số tiền, nội dung chuyển khoản và ảnh biên lai.
2. Duyệt, có thể kèm ghi chú tối đa 500 ký tự.
3. Studio chuyển sang gói đích. Hạn mới tính theo UC-13: gia hạn sớm thì nối từ hạn cũ, các trường hợp còn lại thì đến ngày đầu tháng sau.
4. Yêu cầu chuyển sang đã duyệt và ghi người duyệt, thời điểm duyệt, hạn đã áp dụng.

Nếu sau khi duyệt studio vẫn đang dùng quá dung lượng, số album hoặc số thành viên của gói mới, hệ thống vẫn duyệt và trả một cảnh báo. Cảnh báo không tự xóa dữ liệu. Việc tạo mới sẽ bị chặn cho đến khi studio nằm trong hạn mức.

**Luồng từ chối:** Nhập lý do, bắt buộc, tối đa 500 ký tự. Yêu cầu chuyển sang đã từ chối. Gói studio không đổi.

**Từ chối thao tác:**

- Không tìm thấy yêu cầu.
- Yêu cầu không còn chờ: "Yêu cầu này đã được xử lý trước đó."
- Từ chối mà không có lý do: "Vui lòng nhập lý do từ chối."

## UC-42 — Quản lý mẫu thiệp dùng chung

**Luồng:**

1. Xem toàn bộ mẫu, kể cả mẫu studio không còn được chọn. Mỗi mẫu gắn một loại: cưới, kỷ yếu, hoặc sinh nhật.
2. Sửa tên mẫu. Tên bắt buộc, tối đa 80 ký tự.
3. Đặt hoặc đổi loại mẫu. Loại bắt buộc, một trong ba giá trị trên.
4. Sắp xếp thứ tự mẫu trong từng loại. Danh sách thứ tự không được rỗng.
5. Tải ảnh bìa JPG tối đa 2 MB vào thư mục mẫu của nền tảng, hoặc gỡ ảnh bìa.
6. Gỡ mẫu khỏi danh sách studio được chọn.

**Hệ quả:** Studio không chọn được mẫu đã gỡ cho thiệp mới. Khi tạo thiệp, chỉ hiện mẫu còn mở và cùng loại. Thiệp đã dùng mẫu đó không bị xóa bởi thao tác gỡ mẫu.

**Từ chối:** Thiếu tên: "Vui lòng nhập tên mẫu." Thiếu hoặc sai loại: "Vui lòng chọn loại mẫu thiệp." Thiếu thứ tự: "Thiếu thứ tự mẫu thiệp."

## UC-43 — Quản lý nhạc dùng chung

**Luồng:**

1. Xem thư viện nhạc nền tảng.
2. Tải một file nhạc, kèm tên bài và ca sĩ, rồi lưu vào thư viện.
3. Sửa tên bài hoặc ca sĩ.
4. Xóa bài. File trong kho bị xóa theo.

**Hệ quả:** Studio thấy bài còn lại khi gắn nhạc cho thiệp. Bài đã xóa không còn chọn được. Thiệp đang trỏ tới bài đã xóa cần được studio gắn nhạc khác.

**Từ chối:** Không tìm thấy bài khi sửa hoặc xóa: "Không tìm thấy bài hát."
