# Đặc tả: Album và ảnh

Nguồn: PICORA. Use case UC-15 đến UC-23.

Chủ studio và nhân viên đều làm được các việc trong nhóm này, miễn là đang ở một studio hoạt động. Gói hết hạn thì mọi thao tác ghi trong nhóm bị chặn. Xem album vẫn được.

Album thuộc một studio. Slug album chỉ cần duy nhất trong studio đó, không cần duy nhất trên toàn hệ thống.

## Dữ liệu một album

| Trường | Ràng buộc |
| --- | --- |
| Tên album | Bắt buộc khi tạo, tối đa 160 ký tự |
| Tên khách | Bắt buộc khi tạo, tối đa 160 ký tự |
| Số điện thoại khách | Tùy chọn, tối đa 40 ký tự. Khách xem gallery không nhận trường này |
| Dịp chụp | Tối đa 40 ký tự. Trống thì ghi "Other". Hay gặp: cưới, pre-wedding, kỷ yếu, sinh nhật |
| Mô tả | Tối đa 2000 ký tự |
| Mật khẩu | Tùy chọn, tối đa 100 ký tự. Lưu dạng văn bản để nhân viên xem lại và gửi khách |
| Ngày chụp, ngày hết hạn | Trống hoặc dạng `YYYY-MM-DD` |
| Trạng thái | Đã xuất bản, bản nháp, hoặc đang ẩn. Mặc định đã xuất bản |
| Giao diện | Một trong bốn mẫu: Wedding Luxury, Editorial Magazine, Masonry Gallery, Dark Cinematic. Khi tạo, nếu không chọn thì gợi ý theo dịp chụp |
| Cho tải ảnh | Mặc định có |
| Cho khách chọn ảnh | Mặc định không |
| Số ảnh yêu thích tối đa | Trống là không giới hạn. Nếu có thì từ 1 đến 10000 |
| Ảnh bìa desktop và ảnh bìa mobile | Một ảnh thuộc album, hoặc một file bìa riêng nằm trong thư mục bìa của studio |
| Slug | Tạo từ tên album. Trùng thì thêm `-2`, `-3` |

Ảnh bìa riêng tối đa 25 MB và phải là JPG, PNG hoặc WEBP. File không hợp lệ bị xóa và không gắn vào album.

## UC-15 — Tạo album

**Màn hình:** `/admin/albums/new`, hai bước: thông tin, rồi chọn giao diện.

**Luồng:** Kiểm tra đủ tên album và tên khách, kiểm tra hạn mức số album, tạo slug, lưu album.

**Từ chối:**

- Thiếu tên: "Vui lòng nhập tên album."
- Thiếu khách: "Vui lòng nhập tên khách hàng."
- Ngày sai: "Ngày không hợp lệ."
- Trạng thái lạ: "Trạng thái album không hợp lệ."
- Gói Miễn phí đã đủ 10 album: "Gói Miễn phí cho phép tối đa 10 album. Nâng cấp gói để tạo thêm."
- Ảnh bìa không hợp lệ: "Ảnh bìa không phải tệp JPG, PNG hoặc WEBP hợp lệ."
- Gói hết hạn.

**Kết quả:** Album mới của studio hiện tại. Pro và Business không giới hạn số album.

## UC-16 — Sửa thông tin album

**Màn hình:** `/admin/albums/{id}/edit`.

**Luồng:** Gửi các trường cần đổi. Trường không gửi thì giữ nguyên. Slug và link không đổi khi đổi tên.

**Từ chối:** Cùng các lỗi dữ liệu như lúc tạo, cộng "Không tìm thấy album." và "Giao diện không hợp lệ." khi gửi một mẫu không có trong catalog. Gói hết hạn thì không lưu.

**Kết quả:** Thông tin mới. Ảnh, thứ tự và lựa chọn của khách giữ nguyên, trừ khi trường được sửa trực tiếp ảnh hưởng đến chúng.

## UC-17 — Đổi giao diện album

**Màn hình:** Menu album, thẻ album, hoặc `/admin/albums/{id}/template`.

**Luồng:** Xem thử trên khung desktop hoặc mobile bằng chính ảnh của album. Chọn một giao diện trong catalog và lưu. Ảnh, thông tin và link không đổi.

**Từ chối:** Giao diện không có trong catalog. Gói hết hạn.

## UC-18 — Đặt trạng thái album

**Luồng:** Đặt đã xuất bản, bản nháp, hoặc đang ẩn.

**Hệ quả với khách:**

| Trạng thái | Khách |
| --- | --- |
| Đã xuất bản, còn hạn, studio hoạt động | Xem được |
| Bản nháp | Không xem được |
| Đang ẩn | Không xem được |
| Quá ngày hết hạn | Không xem được, dù trạng thái vẫn là đã xuất bản |
| Studio bị khóa | Không xem được |

Thành viên của đúng studio vẫn mở link để xem trước ở mọi trạng thái trên.

## UC-19 — Gia hạn ngày xem của album

**Luồng:** Cộng số ngày vào ngày hết hạn. Nếu chưa có ngày hết hạn hoặc album đã hết hạn thì cộng từ hôm nay. Không gửi số ngày thì dùng 30. Giá trị được làm tròn và kẹp trong khoảng 1 đến 3650.

**Kết quả:** `expires_at` mới. Không đổi trạng thái xuất bản.

## UC-20 — Xóa album

**Luồng:** Xóa album cùng ảnh gốc, bản xem trước, bản thu nhỏ và ảnh bìa riêng khỏi kho.

**Kết quả:** Link khách không còn album. Lựa chọn của khách trên album đó mất theo.

## UC-21 — Tải ảnh vào album

**Màn hình:** `/admin/albums/{id}/photos`.

**Luồng:**

1. Kiểm tra đuôi và kiểu file là JPG, PNG hoặc WEBP, kích thước từ 1 byte đến 60 MB, và phần dung lượng còn lại của gói.
2. Cấp đường dẫn tải cho ảnh gốc, bản xem trước và bản thu nhỏ. Đường dẫn chỉ ghi được vào thư mục của đúng studio và album, hết hạn sau 15 phút.
3. Trình duyệt tạo bản xem trước cạnh dài 2048px và bản thu nhỏ 1024px, dạng JPEG, rồi tải tối đa 3 ảnh cùng lúc.
4. Hệ thống kiểm tra chữ ký file thật. Bản xem trước lớn hơn 8 MB hoặc bản thu nhỏ lớn hơn 2 MB thì bỏ bản đó, gallery dùng ảnh gốc.
5. Ghi ảnh vào cuối album. Nếu album chưa có ảnh bìa thì ảnh đầu tiên trở thành ảnh bìa.
6. Lỗi mạng, lỗi 429 và lỗi 5xx được thử lại tối đa 4 lần. Xác nhận lại một ảnh đã ghi thì trả về ảnh đó, không tạo bản thứ hai.
7. Còn ảnh đang tải mà đóng tab thì trình duyệt cảnh báo.

**Từ chối:**

- "Chỉ chấp nhận tệp JPG, PNG hoặc WEBP."
- "Ảnh vượt quá 60 MB."
- "Vượt dung lượng gói {tên gói}."
- "Tệp này không phải ảnh JPG, PNG hoặc WEBP hợp lệ."
- "Không tìm thấy tệp vừa tải lên."
- "Không tìm thấy album."

**Kết quả:** Ảnh nằm trong album và tính vào dung lượng studio. Kích thước file tính theo file gốc.

## UC-22 — Sắp xếp, chọn bìa và xóa ảnh

**Luồng sắp xếp:** Gửi thứ tự các ảnh của album. Ảnh không thuộc album thì bỏ qua.

**Luồng ảnh bìa:** Chọn một ảnh của album làm bìa desktop, bìa mobile, hoặc cả hai. Có thể tải một file bìa riêng thay cho việc chọn ảnh trong album.

**Luồng xóa:** Xóa một hoặc nhiều ảnh. File gốc và các bản thu nhỏ bị xóa khỏi kho. Nếu ảnh bị xóa đang là bìa thì album bỏ trỏ tới ảnh đó.

**Từ chối:** Album không thuộc studio, hoặc gói hết hạn.

## UC-23 — Chia sẻ album cho khách

**Màn hình:** `/admin/albums/{id}/share`.

**Luồng:** Hiện link `/s/{địa-chỉ-studio}/{slug-album}`, trạng thái cho tải ảnh, và mật khẩu nếu có. Thành viên sao chép link. Nếu có mật khẩu thì gửi mật khẩu cho khách bằng kênh riêng. Hệ thống không gửi email hay tin nhắn.

Link cũ `/gallery/{slug}` tự chuyển sang link mới khi slug đó xác định được album.

Trang chia sẻ trên Zalo hoặc Facebook nhận tiêu đề, mô tả và ảnh bìa 1200×630 của album đã xuất bản. Album có mật khẩu chỉ có tiêu đề, không có ảnh. Album không xem được thì dùng tiêu đề chung. Gallery luôn gắn `noindex`.

**Kết quả:** Khách dùng link đó cho UC-24 đến UC-27.
