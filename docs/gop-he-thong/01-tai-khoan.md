# Đặc tả: Tài khoản và phiên

Nguồn: PICORA. Use case UC-01 đến UC-06. Hệ thống mới chưa đặt tên.

Phiên đăng nhập là cookie `picora_session`, HttpOnly, SameSite Lax. Database chỉ lưu SHA-256 của token. Ghi nhớ phiên thì cookie sống 30 ngày. Không ghi nhớ thì phiên sống 12 giờ và cookie hết khi đóng trình duyệt. Đổi mật khẩu xóa mọi phiên khác của tài khoản đó.

## UC-01 — Đăng ký studio

**Ai làm:** Khách chưa có tài khoản.

**Màn hình:** `/signup`.

**Dữ liệu nhập:**

| Trường | Ràng buộc |
| --- | --- |
| Họ tên | Bắt buộc, tối đa 120 ký tự |
| Email | Đúng dạng email, chưa thuộc tài khoản nào, so sánh không phân biệt hoa thường |
| Mật khẩu | Ít nhất 6 ký tự |
| Tên studio | Bắt buộc, tối đa 120 ký tự |
| Địa chỉ studio | Slug. Bỏ trống thì tạo từ tên studio. Ít nhất 3 ký tự. Không trùng slug studio khác. Không dùng các slug dành riêng: `admin`, `api`, `app`, `gallery`, `login`, `platform`, `s`, `signup`, `templates`, `www`, `picora` |

**Luồng:** Hệ thống tạo tài khoản, tạo studio gói Miễn phí với thương hiệu mặc định, gán người đăng ký làm chủ studio, rồi mở phiên đã ghi nhớ và đưa vào studio đó.

**Từ chối, trả lỗi theo từng trường:**

- Thiếu họ tên: "Vui lòng nhập họ và tên."
- Email sai dạng: "Vui lòng nhập email hợp lệ."
- Email đã dùng: "Email này đã được đăng ký."
- Mật khẩu ngắn: "Mật khẩu cần ít nhất 6 ký tự."
- Thiếu tên studio: "Vui lòng nhập tên studio."
- Slug trống, ngắn, trùng, hoặc thuộc danh sách dành riêng: báo đúng lý do tương ứng.

**Kết quả:** Có một studio hoạt động và một chủ studio đang đăng nhập.

## UC-02 — Đăng nhập

**Ai làm:** Thành viên studio hoặc quản trị nền tảng.

**Màn hình:** `/login`. Có thể bấm tài khoản demo để điền sẵn email khi môi trường demo bật danh sách đó.

**Dữ liệu nhập:** Email, mật khẩu, và cờ ghi nhớ phiên. Mặc định là có ghi nhớ.

**Luồng:**

1. Tìm tài khoản theo email, không phân biệt hoa thường.
2. Kiểm tra mật khẩu. Sai thì trả một lỗi chung, dù email không tồn tại.
3. Lấy các studio của tài khoản theo thứ tự tham gia.
4. Quản trị nền tảng vào `/platform`, phiên không gắn studio.
5. Thành viên thường vào studio đang hoạt động đầu tiên.

**Từ chối:**

- Sai email hoặc mật khẩu: "Email hoặc mật khẩu không đúng."
- Chỉ thuộc studio bị khóa: "{tên studio} đang bị tạm khóa. Vui lòng liên hệ PICORA."
- Không thuộc studio nào và không phải quản trị nền tảng: "Tài khoản này chưa thuộc studio nào."

**Kết quả:** Cookie phiên được ghi. Lần tải sau, ứng dụng nạp tài khoản, danh sách studio, và dữ liệu studio hiện tại.

## UC-03 — Đăng xuất

**Ai làm:** Người đang có phiên.

**Luồng:** Xóa bản ghi phiên hiện tại và xóa cookie. Phiên trên thiết bị khác không bị ảnh hưởng.

**Kết quả:** Yêu cầu sau được coi là chưa đăng nhập.

## UC-04 — Đổi hồ sơ và mật khẩu

**Ai làm:** Người đang đăng nhập. Màn hình là tab Tài khoản trong `/admin/settings`. Nhân viên cũng vào được tab này. Các tab Studio, Thương hiệu, Thành viên, Gói dịch vụ chỉ chủ studio thấy.

**Dữ liệu:** Họ tên bắt buộc, tối đa 120 ký tự. Email đúng dạng và chưa thuộc tài khoản khác. Mật khẩu mới là tùy chọn. Nếu có đổi mật khẩu thì phải nhập đúng mật khẩu hiện tại, và mật khẩu mới ít nhất 6 ký tự.

**Luồng:** Lưu tên và email. Nếu có mật khẩu mới, lưu mật khẩu mới rồi xóa mọi phiên của tài khoản trừ phiên đang dùng.

**Từ chối:**

- Thiếu tên: "Vui lòng nhập họ và tên."
- Email sai: "Vui lòng nhập email hợp lệ."
- Email trùng: "Email này đã được tài khoản khác sử dụng."
- Mật khẩu mới ngắn: "Mật khẩu mới phải có ít nhất 6 ký tự."
- Mật khẩu hiện tại sai: "Mật khẩu hiện tại không đúng."
- Hết phiên: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."

**Kết quả:** Hồ sơ mới có hiệu lực ngay trên phiên hiện tại. Thiết bị khác phải đăng nhập lại nếu mật khẩu đã đổi.

## UC-05 — Đổi hoặc gỡ ảnh đại diện

**Ai làm:** Người đang đăng nhập, cùng tab Tài khoản.

**Luồng:**

1. Trình duyệt cắt ảnh thành hình vuông và thu về 512px trước khi tải.
2. Hệ thống cấp một đường dẫn thuộc đúng thư mục của tài khoản.
3. Sau khi file nằm trên kho, hệ thống kiểm tra rồi gắn làm ảnh đại diện.
4. Gửi đường dẫn rỗng thì gỡ ảnh.
5. Ảnh cũ bị xóa khỏi kho.

**Từ chối:** Đường dẫn không thuộc tài khoản, file không tồn tại, file lớn hơn 2 MB, hoặc không phải ảnh hợp lệ. File không hợp lệ bị xóa. Thông báo: "Ảnh đại diện không hợp lệ.", "Không tìm thấy ảnh vừa tải lên.", hoặc "Tệp này không phải ảnh hợp lệ."

**Kết quả:** Ảnh đại diện mới hiện trên tài khoản, hoặc tài khoản không còn ảnh.

## UC-06 — Chuyển studio trong phiên

**Ai làm:** Thành viên thuộc từ hai studio, hoặc quản trị nền tảng.

**Màn hình:** Khối tên studio trên sidebar quản trị.

**Luồng:** Chọn một studio mà tài khoản đang là thành viên và studio đó đang hoạt động. Phiên đổi sang studio đó. Dữ liệu quản trị tải lại theo studio mới.

Quản trị nền tảng có thể bỏ studio hiện tại để quay về màn quản trị nền tảng.

**Từ chối:**

- Không phải thành viên: "Bạn không thuộc studio này."
- Studio bị khóa: "{tên studio} đang bị tạm khóa."

**Kết quả:** Các thao tác tiếp theo chạy trong studio vừa chọn. Dữ liệu studio khác không xuất hiện.
