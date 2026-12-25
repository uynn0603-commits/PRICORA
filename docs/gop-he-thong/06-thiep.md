# Đặc tả: Thiệp

Nguồn: PICORA. Use case UC-30 đến UC-37.

Chủ studio và nhân viên quản lý thiệp khi studio đang hoạt động và gói còn hiệu lực. Xem danh sách thiệp vẫn được khi gói hết hạn.

Thiệp thuộc một studio và có slug riêng trong studio đó. Link khách là `/i/{địa-chỉ-studio}/{slug}`.

Mỗi thiệp thuộc đúng một loại. Loại chọn lúc tạo, không đổi sau khi đã lưu. Hạn mức gói đếm chung mọi loại.

## Loại thiệp

| Loại | Dùng khi | Người trên thiệp | Quà / QR |
| --- | --- | --- | --- |
| Cưới | Thiệp cưới | Chú rể và cô dâu | Mừng cưới nhà trai và nhà gái |
| Kỷ yếu | Thiệp mời kỷ yếu, họp lớp, lễ trưởng thành | Lớp, trường, niên khóa | Quỹ lớp, một QR |
| Sinh nhật | Thiệp mời sinh nhật | Người được mừng | Mừng tuổi hoặc quà, một QR |

Mẫu thiệp do nền tảng quản lý (UC-42) cũng gắn một loại. Studio chỉ chọn mẫu còn mở và cùng loại với thiệp đang tạo.

Trang xem mẫu `/mau-thiep` và `/mau-thiep/{id}` nhóm mẫu theo loại.

## Dữ liệu chung

Mọi thiệp có loại, trạng thái nháp hoặc đã xuất bản, mẫu thiệp, lời mời, lời cảm ơn, nhạc, và có thể gắn một album của cùng studio. Ảnh trên thiệp phải thuộc album đó nếu có chọn album.

Link bản đồ phải bắt đầu bằng `https://` nếu có nhập. Ngày dạng `YYYY-MM-DD`. Giờ dạng `HH:mm`.

Sổ lời chúc / lưu bút dùng chung một kho: tên tối đa 60 ký tự, nội dung tối đa 500 ký tự, tối đa 100 mục mới nhất.

Phần nhận quà có ba chế độ: không hiện, mã VietQR từ ngân hàng và số tài khoản, hoặc ảnh QR tải lên.

## Nội dung theo loại

### Cưới

Bắt buộc: tên chú rể, tên cô dâu.

Mẫu thông thường còn có tên bố mẹ hai bên, ngày cưới, giờ, địa điểm, địa chỉ, link bản đồ, và tối đa 16 ảnh chọn từ album đã gắn.

Mẫu thiệp truyền thống dùng một nội dung có cấu trúc:

- Hai bên gia đình: tên bố, tên mẹ, địa chỉ, quê, ảnh, và phần mừng cưới.
- Tối đa 8 sự kiện. Mỗi sự kiện có tên, loại, ngày, giờ, địa điểm, địa chỉ, link bản đồ và ảnh.
- Tối đa 8 địa điểm trên bản đồ.
- Tối đa 24 ảnh, mỗi ảnh một vai trò: bìa, cô dâu chú rể, gia đình, kỷ niệm, hoặc gallery.
- Lịch và đếm ngược có thể bật hoặc tắt.
- Mừng cưới của mỗi bên có ba chế độ nêu trên.

Loại sự kiện cưới gồm lễ ăn hỏi, lễ thành hôn, lễ vu quy, ăn cỗ nhà trai, ăn cỗ nhà gái, tiệc báo hỷ, và khác.

Slug tạo từ hai tên.

### Kỷ yếu

Bắt buộc: tên lớp hoặc tên tập thể, tên trường, niên khóa.

Tùy chọn: giáo viên chủ nhiệm, slogan lớp, số học sinh, lời mời họp lớp.

Sự kiện gồm lễ trưởng thành hoặc lễ tốt nghiệp, lễ phát bằng, tiệc họp lớp, nhận kỷ yếu, và khác. Mỗi sự kiện có tên, ngày, giờ, địa điểm, địa chỉ, link bản đồ và ảnh. Tối đa 8 sự kiện.

Ảnh: tối đa 24 ảnh từ album đã gắn, vai trò bìa, tập thể, chân dung, kỷ niệm, hoặc gallery.

Nhận quà: một phần quỹ lớp, không tách hai nhà.

Slug tạo từ tên lớp và niên khóa.

### Sinh nhật

Bắt buộc: tên người được mừng, ngày tiệc.

Tùy chọn: tuổi hoặc mốc (thôi nôi, đầy tháng, sinh nhật tròn), người tổ chức, chủ đề tiệc, giờ, địa điểm, địa chỉ, link bản đồ.

Sự kiện mặc định là tiệc sinh nhật. Có thể thêm mục khác, tối đa 8 sự kiện, cùng cấu trúc ngày giờ địa điểm như loại kỷ yếu.

Ảnh: tối đa 16 ảnh từ album đã gắn.

Nhận quà: một phần mừng tuổi hoặc quà sinh nhật.

Slug tạo từ tên người được mừng.

## UC-30 — Tạo thiệp

**Màn hình:** `/admin/invitations/new` và `/admin/invitations/create`.

**Luồng:**

1. Chọn loại: cưới, kỷ yếu, hoặc sinh nhật.
2. Chọn mẫu thuộc đúng loại đó.
3. Nhập các trường bắt buộc của loại, chọn nháp hoặc xuất bản, nhập phần nội dung còn lại của mẫu.
4. Hệ thống tạo slug theo loại và bảo đảm slug chưa dùng trong studio.

**Từ chối:**

- Thiếu loại, hoặc loại không phải cưới / kỷ yếu / sinh nhật: "Vui lòng chọn loại thiệp."
- Mẫu không cùng loại với thiệp, hoặc mẫu đã bị nền tảng gỡ khỏi danh sách chọn.
- Cưới thiếu một trong hai tên: "Vui lòng nhập tên chú rể và cô dâu."
- Kỷ yếu thiếu tên lớp, trường hoặc niên khóa: "Vui lòng nhập tên lớp, tên trường và niên khóa."
- Sinh nhật thiếu tên người được mừng hoặc ngày tiệc: "Vui lòng nhập tên người được mừng và ngày tiệc."
- Trạng thái lạ: "Trạng thái thiệp không hợp lệ."
- Ngày sai: "Ngày không hợp lệ."
- Bản đồ không phải https: "Liên kết bản đồ phải bắt đầu bằng https://."
- Nhạc không hợp lệ: "Nhạc nền không hợp lệ. Hãy tải file MP3 hoặc chọn bài gợi ý."
- Gói Miễn phí đã có 1 thiệp, kể cả loại khác: "Gói Miễn phí cho phép tối đa 1 thiệp. Nâng cấp gói để tạo thêm."
- Ảnh không thuộc album của studio.
- Gói hết hạn.

**Kết quả:** Một thiệp của studio. Link điền `/f/{token}` có sau khi lưu. Pro và Business không giới hạn số thiệp.

## UC-31 — Sửa thiệp

**Màn hình:** `/admin/invitations/{id}`.

**Luồng:** Sửa các trường của UC-30, trừ loại thiệp, rồi lưu. Khách đang mở thiệp đã xuất bản thấy nội dung mới ở lần tải sau. Slug công khai không đổi khi sửa nội dung hay đổi tên.

**Từ chối:** Cùng ràng buộc nội dung như lúc tạo. Không đổi được loại. Không tìm thấy thiệp của studio. Gói hết hạn.

## UC-32 — Xóa thiệp

**Luồng:** Xóa thiệp của studio hiện tại. Link công khai và link điền nội dung của thiệp đó hết hiệu lực.

**Từ chối:** Không tìm thấy thiệp, hoặc gói hết hạn.

## UC-33 — Gắn nhạc cho thiệp

**Luồng:** Chọn một trong ba nguồn. Cùng cách cho cả ba loại thiệp.

1. Bài trong thư viện do quản trị nền tảng quản lý.
2. Bài MP3 studio đã tải lên, lưu trong thư mục nhạc của studio.
3. Một URL `https` trỏ tới file nhạc.

Có thể để trống nếu thiệp không phát nhạc.

**Từ chối:** Giá trị không thuộc ba nguồn trên.

## UC-34 — Tạo ảnh chia sẻ và QR nhận quà

**Luồng ảnh chia sẻ:** Tạo một ảnh từ nội dung thiệp để gửi kèm khi chia sẻ link. Ảnh lấy tên và ngày theo loại: cặp đôi, lớp và niên khóa, hoặc người được mừng.

**Luồng QR:**

- Cưới, chế độ ảnh QR: tải một ảnh mã vào thư mục của studio và gắn cho bên nhà trai hoặc nhà gái. Chế độ VietQR lưu ngân hàng, số tài khoản và tên chủ tài khoản. Chế độ không hiện thì khách không thấy phần mừng cưới của bên đó.
- Kỷ yếu: một QR quỹ lớp, cùng ba chế độ.
- Sinh nhật: một QR mừng tuổi hoặc quà, cùng ba chế độ.

**Từ chối:** Ảnh QR không phải ảnh hợp lệ hoặc không thuộc studio. Gói hết hạn thì không tạo mới.

## UC-35 — Xem thiệp đã xuất bản

**Ai làm:** Khách.

**Màn hình:** `/i/{địa-chỉ-studio}/{slug}`. Trang mẫu để xem trước một mẫu nằm ở `/mau-thiep` và `/mau-thiep/{id}`, lọc theo loại.

**Luồng:** Khách thấy nội dung đúng loại thiệp, ảnh, sự kiện, bản đồ, nhạc và phần nhận quà nếu được bật. Studio phải đang hoạt động. Sổ trên thiệp cưới và sinh nhật gọi là lời chúc. Sổ trên thiệp kỷ yếu gọi là lưu bút.

**Không xem được:** Slug sai, thiệp còn nháp, hoặc studio không hoạt động.

## UC-36 — Gửi lời chúc

**Ai làm:** Khách đang xem thiệp đã xuất bản, mọi loại.

**Dữ liệu:** Tên tối đa 60 ký tự và nội dung tối đa 500 ký tự. Cả hai đều bắt buộc.

**Luồng:** Lưu vào sổ của đúng thiệp. Sổ trả về tối đa 100 mục mới nhất. Nhãn trên thiệp kỷ yếu là lưu bút; hai loại còn lại là lời chúc.

**Từ chối:**

- Thiếu tên hoặc nội dung: "Vui lòng nhập tên và lời chúc." Với kỷ yếu: "Vui lòng nhập tên và lưu bút."
- Gửi quá 5 lần trong 10 phút từ cùng một địa chỉ mạng cho cùng một thiệp: "Bạn đã gửi khá nhiều lời chúc. Vui lòng thử lại sau ít phút."
- Thiệp không còn xuất bản hoặc studio không hoạt động: "Không tìm thấy thiệp."

Bộ đếm nằm trong bộ nhớ từng tiến trình máy chủ.

## UC-37 — Điền nội dung thiệp qua link riêng

**Ai làm:** Người nhận link, không cần tài khoản.

**Màn hình:** `/f/{token}`.

**Luồng:**

1. Studio gửi link chứa token của một thiệp. Link có sau khi thiệp đã lưu, với đủ trường bắt buộc của loại đó.
2. Người nhận thấy tên studio, loại thiệp và form nội dung hiện tại.
3. Sửa các mục được form mở. Form cưới gồm thông tin hai nhà và QR mừng cưới. Form kỷ yếu gồm lớp, trường, lịch sự kiện và QR quỹ lớp. Form sinh nhật gồm người được mừng, ngày tiệc, địa điểm và QR quà.
4. Lưu. Hệ thống chỉ ghi những trường thực sự đổi, cập nhật nội dung thiệp, và thêm một mốc vào lịch sử sửa.
5. Studio thấy nội dung mới và thời điểm khách cập nhật.

**Quy tắc:** Token xác định đúng một thiệp. Không đổi được loại thiệp từ form điền. Studio không hoạt động thì form mở được nhưng không nhận nội dung mới. Lưu khi không có trường nào đổi thì giữ nguyên và báo không đổi. Lịch sử giữ tối đa 20 mốc mới nhất. Ảnh QR cũ bị thay thì file cũ bị xóa.
