# Đặc tả: Trang công khai và vận hành demo

Nguồn: PICORA. Use case UC-44 đến UC-47.

Nhóm này không thuộc một studio đang đăng nhập, trừ UC-47.

## UC-44 — Xem mẫu giao diện album

**Ai làm:** Khách.

**Màn hình:** `/templates/{id}/demo`.

**Bốn mẫu:**

| Mã | Tên |
| --- | --- |
| `wedding-luxury` | Wedding Luxury |
| `editorial-magazine` | Editorial Magazine |
| `masonry-gallery` | Masonry Gallery |
| `dark-cinematic` | Dark Cinematic |

**Luồng:** Mở trang mẫu với bộ ảnh minh họa của giao diện đó. Trang này không phải album của một studio và không nhận lựa chọn hay mật khẩu của khách.

**Kết quả:** Người xem biết bố cục trước khi một studio chọn giao diện cho album thật. Trong quản trị, bước chọn giao diện cũng xem được các mẫu này.

## UC-45 — Gửi yêu cầu xem demo

**Ai làm:** Khách trên trang giới thiệu.

**Dữ liệu:**

| Trường | Ràng buộc |
| --- | --- |
| Tên studio | Ít nhất 2 ký tự, tối đa 80 |
| Người liên hệ | Ít nhất 2 ký tự, tối đa 80 |
| Số điện thoại | Đúng dạng số điện thoại, có thể có dấu cộng, khoảng trắng, dấu chấm hoặc gạch |
| Email | Đúng dạng email, tối đa 120 ký tự |
| Thời gian mong muốn | Ít nhất 2 ký tự, tối đa 120 |
| Ghi chú | Tùy chọn, tối đa 500 ký tự |

**Luồng:** Lưu một yêu cầu mới và trả về mã yêu cầu. Chức năng hiện tại dừng ở việc lưu. Không có màn quản trị trong PICORA để gọi lại cho khách.

**Từ chối:**

- Thiếu hoặc sai trường: "Vui lòng kiểm tra lại thông tin." kèm lỗi từng trường.
- Cùng một địa chỉ mạng gửi quá 5 lần trong 10 phút: "Bạn vừa gửi vài yêu cầu. Vui lòng thử lại sau ít phút."

Bộ đếm nằm trong bộ nhớ từng tiến trình máy chủ.

## UC-46 — Đọc điều khoản và bảo mật

**Ai làm:** Khách.

**Màn hình:** `/dieu-khoan` và `/bao-mat`.

**Luồng:** Mở trang và đọc nội dung tĩnh. Không có form, không lưu dữ liệu.

## UC-47 — Khôi phục dữ liệu demo

**Ai làm:** Chủ studio hoặc quản trị nền tảng, và chỉ khi máy chủ bật cờ cho phép khôi phục demo.

**Màn hình:** Cài đặt → Studio, nút khôi phục dữ liệu demo.

**Luồng:** Xóa dữ liệu đang có của nền tảng, gồm studio tự đăng ký và ảnh đã tải lên, rồi nạp lại bộ dữ liệu mẫu. Phiên của người vừa bấm được giữ để họ không bị đăng xuất giữa chừng.

**Từ chối:**

- Máy chủ không bật cờ: "Máy chủ này không cho phép khôi phục dữ liệu demo."
- Nhân viên thường: "Chỉ chủ studio mới thực hiện được thao tác này."

**Kết quả:** Nền tảng trở về bộ demo ban đầu. Nút này chỉ xuất hiện khi máy chủ bật cho phép khôi phục demo.
