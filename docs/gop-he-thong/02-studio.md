# Đặc tả: Studio, thành viên, dung lượng

Nguồn: PICORA. Use case UC-07 đến UC-12.

Chủ studio quản lý hồ sơ, thương hiệu và thành viên tại `/admin/settings`. Nhân viên không thấy các tab đó. Trang dung lượng nằm ở `/admin/storage` và cả hai vai trò đều xem được.

Khi gói trả phí hết hạn, chủ studio không sửa studio, thương hiệu, thành viên. Xem dung lượng vẫn được.

## UC-07 — Sửa tên và địa chỉ studio

**Ai làm:** Chủ studio, gói còn hiệu lực.

**Màn hình:** Cài đặt → Studio.

**Dữ liệu:**

| Trường | Ràng buộc |
| --- | --- |
| Tên studio | Bắt buộc, tối đa 120 ký tự |
| Địa chỉ studio | Slug ít nhất 3 ký tự, duy nhất, không thuộc slug dành riêng của hệ thống |

**Luồng:** Lưu tên, địa chỉ, hoặc cả hai. Link khách dạng `/s/{địa-chỉ-studio}/{album}` dùng địa chỉ mới ngay sau khi lưu.

**Từ chối:**

- Không phải chủ studio: "Chỉ chủ studio mới thực hiện được thao tác này."
- Gói hết hạn: "Gói dịch vụ đã hết hạn. Vui lòng gia hạn tại Cài đặt → Gói dịch vụ và chờ quản trị viên duyệt."
- Tên trống: "Vui lòng nhập tên studio."
- Địa chỉ trống, ngắn hơn 3 ký tự, trùng studio khác, hoặc là slug dành riêng.

**Kết quả:** Tên và địa chỉ mới dùng cho quản trị và cho link khách.

## UC-08 — Sửa thương hiệu studio

**Ai làm:** Chủ studio, gói còn hiệu lực.

**Màn hình:** Cài đặt → Thương hiệu.

**Dữ liệu:**

| Trường | Ràng buộc |
| --- | --- |
| Số ngày hết hạn mặc định của album | Số nguyên từ 1 đến 3650 |
| Bật mật khẩu album theo mặc định | Có hoặc không |
| Khẩu hiệu | Tối đa 160 ký tự. Để trống thì dùng "Your Photos. Your Memories." |
| Màu chính, màu phụ | Mã hex 6 ký tự, ví dụ `#7552F6` |
| Logo | Ảnh PNG, JPEG, WEBP hoặc SVG dạng data URL, không vượt 800 KB. Có thể để trống để bỏ logo |

**Luồng:** Lưu phần thương hiệu được sửa. Gallery của studio dùng logo, màu và khẩu hiệu này. Chân trang gallery vẫn ghi vận hành bởi PICORA.

**Từ chối:**

- Thời hạn ngoài 1–3650: "Thời hạn phải từ 1 đến 3650 ngày."
- Màu sai: "Hãy dùng mã màu hex 6 ký tự, ví dụ #7552F6."
- Logo sai loại hoặc quá lớn: "Logo không hợp lệ hoặc vượt 800 KB."
- Cùng các chặn quyền và gói hết hạn như UC-07.

**Kết quả:** Lần xem gallery sau dùng thương hiệu mới. Album đã tạo không bị đổi ngày hết hạn hay mật khẩu đã lưu.

## UC-09 — Thêm thành viên

**Ai làm:** Chủ studio, gói còn hiệu lực.

**Màn hình:** Cài đặt → Thành viên.

**Dữ liệu:** Email bắt buộc. Vai trò là chủ studio hoặc nhân viên. Nếu email chưa có tài khoản thì thêm họ tên và mật khẩu tạm.

**Luồng:**

1. Đếm thành viên hiện tại so với hạn mức gói.
2. Nếu email đã có tài khoản và chưa ở studio này, gắn tài khoản đó vào studio. Không tạo mật khẩu mới.
3. Nếu email chưa có tài khoản, tạo tài khoản rồi gắn vào studio.
4. Danh sách thành viên được trả lại.

**Hạn mức:** Miễn phí 2, Pro 5, Business 20 thành viên.

**Từ chối:**

- Đã đủ người: "Gói {tên gói} cho phép tối đa {số} thành viên."
- Email sai: "Vui lòng nhập email hợp lệ."
- Đã là thành viên: "Người này đã là thành viên của studio."
- Tài khoản mới thiếu tên: "Vui lòng nhập họ và tên."
- Mật khẩu tạm ngắn: "Mật khẩu tạm cần ít nhất 6 ký tự."

**Kết quả:** Người mới vào được studio với vai trò đã chọn. Một tài khoản có thể thuộc nhiều studio.

## UC-10 — Đổi vai trò thành viên

**Ai làm:** Chủ studio, gói còn hiệu lực.

**Dữ liệu:** Mã thành viên và vai trò mới, chỉ `chủ studio` hoặc `nhân viên`.

**Luồng:** Đổi vai trò của thành viên thuộc studio hiện tại.

**Từ chối:**

- Vai trò lạ hoặc không tìm thấy người: "Không tìm thấy thành viên."
- Hạ vai trò của chủ studio cuối cùng: "Studio cần ít nhất một chủ studio."

**Kết quả:** Quyền trên studio này đổi ngay. Phiên đang mở của người đó nhận vai trò mới ở lần kiểm tra kế tiếp.

## UC-11 — Gỡ thành viên

**Ai làm:** Chủ studio, gói còn hiệu lực.

**Luồng:** Xóa tư cách thành viên tại studio này và xóa các phiên của người đó đang gắn với studio này.

**Từ chối:**

- Tự gỡ mình: "Bạn không thể tự xóa mình khỏi studio."
- Gỡ chủ studio cuối cùng: "Studio cần ít nhất một chủ studio."
- Không phải thành viên: "Không tìm thấy thành viên."

**Kết quả:** Người bị gỡ không còn vào studio này. Tài khoản và các studio khác của họ vẫn còn.

## UC-12 — Xem dung lượng đã dùng

**Ai làm:** Chủ studio và nhân viên.

**Màn hình:** `/admin/storage`.

**Luồng:** Trang cộng dung lượng file ảnh của studio và so với hạn mức gói. Hiện tổng hạn mức, phần đã dùng, tỷ lệ, và phần của từng album. Từ 80% thì hiện cảnh báo. Từ 95% thì thanh dung lượng chuyển sang trạng thái đầy.

**Hạn mức:** Miễn phí 5 GB, Pro 200 GB, Business 1 TB.

**Kết quả:** Người xem biết album nào đang chiếm dung lượng. Trang không xóa ảnh. Chủ studio có lối sang tab Gói dịch vụ. Việc chặn upload khi vượt hạn mức nằm ở UC-21.
