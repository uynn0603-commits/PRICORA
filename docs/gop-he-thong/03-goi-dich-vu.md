# Đặc tả: Gói dịch vụ

Nguồn: PICORA. Use case UC-13 và UC-14.

Chỉ chủ studio vào tab Gói dịch vụ. Tab này vẫn mở khi gói đã hết hạn, vì đó là nơi nộp tiền gia hạn.

## Ba gói

| Gói | Giá | Dung lượng | Album | Thành viên | Thiệp |
| --- | --- | --- | --- | --- | --- |
| Miễn phí | 0đ | 5 GB | 10 | 2 | 1 |
| Pro | 199.000đ/tháng | 200 GB | Không giới hạn | 5 | Không giới hạn |
| Business | 599.000đ/tháng | 1 TB | Không giới hạn | 20 | Không giới hạn |

Gói Miễn phí không có ngày hết hạn. Gói trả phí hết hiệu lực vào 00:00 ngày đầu tháng dương lịch tiếp theo, tính theo giờ Việt Nam. Ví dụ duyệt tiền trong tháng 12 thì hạn là 01/01. Gia hạn trước khi hết hạn thì cộng thêm một tháng từ hạn hiện tại, không tính từ ngày nộp tiền. Gia hạn sau khi đã hết hạn thì tính từ tháng hiện tại.

Hết hạn thì studio vẫn đăng nhập và xem dữ liệu. Không tạo, sửa, xóa, tải ảnh, sửa album hay sửa thiệp. Album khách đã nhận vẫn xem được.

Về gói Miễn phí là thao tác trực tiếp, không cần chuyển khoản, nhưng chỉ được khi studio không đang vượt dung lượng, số album hoặc số thành viên của gói Miễn phí. Gói trả phí không đổi trực tiếp. Phải gửi xác nhận chuyển khoản và chờ quản trị viên duyệt. Duyệt hoặc từ chối nằm ở UC-41.

## UC-13 — Xem gói và gửi xác nhận chuyển khoản

**Ai làm:** Chủ studio.

**Màn hình:** Cài đặt → Gói dịch vụ.

**Luồng xem:** Thấy gói hiện tại, hạn dùng, tài khoản ngân hàng nền tảng, và các yêu cầu thanh toán của studio.

**Luồng gửi yêu cầu:**

1. Chọn loại việc: đổi gói, hoặc gia hạn đúng gói đang dùng.
2. Hệ thống tạo nội dung chuyển khoản từ tiền tố ngân hàng, một phần địa chỉ studio, mã gói và một đoạn ngẫu nhiên.
3. Hiện ảnh VietQR đã điền số tiền và nội dung chuyển khoản. Ảnh QR lấy từ dịch vụ VietQR theo ngân hàng nền tảng đã cấu hình.
4. Chủ studio tải ảnh biên lai JPG, PNG hoặc WEBP, tối đa 10 MB.
5. Gửi yêu cầu. Trạng thái là chờ duyệt. Gói chưa đổi.

**Dữ liệu lưu của một yêu cầu:** Studio, người gửi, loại đổi hoặc gia hạn, gói đích, số tiền đúng giá gói, nội dung chuyển khoản, ảnh biên lai, ghi chú tùy chọn tối đa 500 ký tự.

**Từ chối:**

- Không phải chủ studio.
- Gói đích không tồn tại, hoặc là gói miễn phí: "Chỉ gói trả phí mới cần gửi xác nhận chuyển khoản."
- Loại yêu cầu không phải đổi hoặc gia hạn.
- Thiếu nội dung chuyển khoản.
- Ảnh không phải JPG, PNG, WEBP hoặc lớn hơn 10 MB.
- Nền tảng chưa cấu hình ngân hàng nhận tiền.
- Đã có một yêu cầu chờ: "Studio đang có một yêu cầu chờ duyệt. Hãy hủy yêu cầu cũ trước khi gửi yêu cầu mới."
- Gia hạn nhưng chọn gói khác gói hiện tại: "Gói gia hạn không khớp với gói hiện tại của studio."
- Đổi sang đúng gói đang dùng: "Studio đang dùng gói này. Hãy chọn Gia hạn nếu bạn muốn đóng tiền cho tháng tiếp theo."
- Đổi sang gói có hạn mức thấp hơn mức studio đang dùng. Báo dung lượng, số album hoặc số thành viên đang vượt.

Ảnh biên lai bị xóa nếu yêu cầu không được nhận.

**Kết quả:** Một yêu cầu chờ duyệt. Chủ studio thấy trạng thái đó cho đến khi quản trị viên xử lý hoặc tự hủy.

## UC-14 — Hủy yêu cầu thanh toán đang chờ

**Ai làm:** Chủ studio.

**Luồng:** Hủy đúng yêu cầu của studio mình nếu nó còn trạng thái chờ. Xóa ảnh biên lai.

**Từ chối:** Không tìm thấy yêu cầu chờ của studio này: "Không tìm thấy yêu cầu đang chờ duyệt." Yêu cầu đã duyệt hoặc đã từ chối không hủy ở đây.

**Kết quả:** Studio có thể gửi một yêu cầu mới.
