# Đặc tả: Gallery và chọn ảnh

Nguồn: PICORA. Use case UC-24 đến UC-29.

Gallery dùng chung một mô hình dữ liệu cho cả bốn giao diện. Đổi giao diện không đổi cách chọn ảnh, tải ảnh hay lightbox.

## UC-24 — Xem gallery

**Ai làm:** Khách không cần tài khoản. Thành viên của studio sở hữu album cũng mở được link.

**Màn hình:** `/s/{địa-chỉ-studio}/{slug-album}`.

**Luồng khi album mở được:**

1. Hiện logo, màu và khẩu hiệu của studio sở hữu album.
2. Hiện ảnh bìa, tên album, tên khách, ngày chụp, tổng số ảnh và lưới theo giao diện đã chọn.
3. Lightbox xem ảnh trước sau, chuyển bằng phím mũi tên hoặc vuốt.
4. Chân trang ghi vận hành bởi PICORA.

Bốn giao diện là Wedding Luxury, Editorial Magazine, Masonry Gallery và Dark Cinematic. Masonry tải ảnh dần theo lô.

**Trạng thái không xem được:**

| Tình huống | Khách thấy |
| --- | --- |
| Sai studio hoặc sai album | Không có album |
| Studio bị khóa | Album không khả dụng |
| Quá ngày hết hạn | Album hết hạn |
| Đang ẩn | Album không khả dụng |
| Bản nháp | Album chưa công bố |
| Có mật khẩu và chưa mở khóa | Form mật khẩu. Có thể thấy ảnh bìa làm nền mờ, không thấy bộ ảnh và không thấy lựa chọn |

Thành viên của đúng studio xem trước được mọi trạng thái trên và không cần mật khẩu. Số điện thoại khách không được gửi ra gallery.

## UC-25 — Mở album có mật khẩu

**Ai làm:** Khách.

**Luồng:** Nhập mật khẩu. Đúng thì nhận một token ký theo album và mật khẩu hiện tại. Trình duyệt gửi token ở các lần xem sau. Đổi mật khẩu làm token cũ hết hiệu lực.

**Từ chối:**

- Sai hoặc album không có mật khẩu: "Mật khẩu không đúng. Vui lòng thử lại."
- Quá 10 lần thử trong 10 phút cho cùng một địa chỉ mạng và cùng một album: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ít phút."

Bộ đếm này nằm trong bộ nhớ của từng tiến trình máy chủ. Nhiều tiến trình thì mỗi tiến trình đếm riêng.

**Kết quả:** Khách xem gallery như album không mật khẩu. Mật khẩu thật không bao giờ gửi xuống trình duyệt. Trước khi mở khóa, trình duyệt chỉ biết album đang được bảo vệ.

## UC-26 — Tải ảnh

**Ai làm:** Khách đang xem được album, và album đang bật cho tải ảnh.

**Luồng:** Tải một ảnh gốc, hoặc đóng gói cả album thành ZIP bằng trình duyệt. ZIP dùng ảnh gốc. Một ảnh không tải được thì ZIP vẫn tạo và ghi chú ảnh đó. Lưới và lightbox dùng bản xem trước. Ảnh gốc chỉ dùng khi tải.

**Khi tắt cho tải:** Không hiện nút tải từng ảnh và không hiện nút tải cả album.

## UC-27 — Gửi ảnh yêu thích và yêu cầu sửa

**Ai làm:** Khách đang xem được album. Album phải bật cho khách chọn ảnh.

**Hai danh sách riêng:**

- Yêu thích: chạm tim để thêm hoặc bỏ. Nếu album đặt giới hạn thì giới hạn chỉ áp cho danh sách này.
- Cần sửa: mở bảng ghi chú của từng ảnh. Gõ tay hoặc chọn gợi ý như chỉnh da, làm sáng, xóa vật thừa. Ảnh nào cũng ghi được, không cần thả tim. Mỗi yêu cầu tối đa 500 ký tự.

Khách xem lại ảnh đã đánh dấu, thêm ghi chú chung tối đa 2000 ký tự, rồi gửi. Cần ít nhất một ảnh yêu thích hoặc một yêu cầu sửa. Bản nháp giữ trên trình duyệt nên tải lại trang không mất.

**Luồng gửi:** Gửi lại thì thay toàn bộ danh sách cũ của album. Nếu một yêu cầu bị sửa hoặc bị xóa, lời nhắn "đã sửa" mà studio gắn với đúng câu yêu cầu đó cũng mất, và ảnh quay về trạng thái cần sửa.

**Từ chối:**

- Album không mở được: "Album không khả dụng."
- Thành viên studio đang xem trước: "Đây là chế độ xem trước của studio; chỉ khách hàng mới gửi được lựa chọn."
- Chưa bật chọn ảnh: "Album này không bật chọn ảnh."
- Studio đã chốt: "Studio đã chốt danh sách ảnh, không thể thay đổi nữa."
- Gửi ảnh không còn trong album: "Một số ảnh không còn trong album. Vui lòng tải lại trang."
- Vượt số tim: "Bạn chỉ được chọn tối đa {số} ảnh yêu thích."
- Trống cả hai danh sách: "Hãy chọn ít nhất một ảnh yêu thích hoặc ghi một yêu cầu sửa."

**Kết quả:** Album có một danh sách lựa chọn, gồm ảnh yêu thích, ghi chú chung, yêu cầu từng ảnh và thời điểm gửi.

## UC-28 — Xem và chốt danh sách khách chọn

**Ai làm:** Thành viên studio.

**Màn hình:** Quản lý ảnh của album.

**Luồng:**

1. Thấy số ảnh yêu thích và số ảnh cần sửa.
2. Lọc tất cả, yêu thích, hoặc cần sửa. Yêu cầu hiện dưới từng ảnh.
3. Sao chép tên file của danh sách đang xem, hoặc tải file văn bản gồm hai phần: ảnh yêu thích, rồi ảnh cần sửa kèm yêu cầu.
4. Chốt danh sách. Khách không gửi bản mới được.
5. Mở lại thì khách gửi được tiếp.
6. Xóa lựa chọn thì album không còn danh sách nào.

**Từ chối:** Album không thuộc studio, hoặc gói hết hạn.

**Kết quả:** Một album chỉ giữ một danh sách. Không có email tự động cho studio.

## UC-29 — Đánh dấu ảnh đã sửa

**Ai làm:** Thành viên studio, trên ảnh đang có yêu cầu sửa.

**Luồng:**

1. Đánh dấu đã sửa. Có thể kèm lời nhắn tối đa 500 ký tự.
2. Có thể tải một file JPG, PNG hoặc WEBP mới, tối đa 60 MB, để thay ảnh gốc. Ảnh giữ nguyên mã, vị trí, tên, tim và yêu cầu. File cũ và các bản thu nhỏ cũ bị xóa. Bản mới có đường dẫn mới để trình duyệt không dùng ảnh cũ trong bộ nhớ đệm.
3. Khách thấy nhãn đã sửa, lời nhắn trong bảng ghi chú và trong lightbox, cùng dòng tiến độ "Studio đã sửa xong x/y ảnh".
4. Sao chép một tin nhắn có sẵn kèm link album để dán sang Zalo hoặc kênh khác.
5. Hoàn tác thì bỏ đánh dấu đã sửa của ảnh đó.

**Quy tắc:** Lời nhắn gắn với đúng nội dung yêu cầu. Khách sửa câu yêu cầu và gửi lại thì ảnh không còn tính là đã sửa. Không có email hay SMS.

**Từ chối:** File thay thế sai định dạng, quá 60 MB, vượt dung lượng gói, hoặc gói hết hạn.
