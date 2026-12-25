# Danh sách use case PICORA

Tài liệu này là danh mục use case của PICORA. Toàn bộ nhóm được mang sang hệ thống mới để xây lại chức năng. Hệ thống mới chưa đặt tên. Tài liệu không ánh xạ sang chức năng có sẵn của hệ thống đó.

Đặc tả chi tiết nằm ở các file cùng thư mục:

| Nhóm | Use case | File |
| --- | --- | --- |
| Tài khoản và phiên | UC-01 → UC-06 | [01-tai-khoan.md](01-tai-khoan.md) |
| Studio, thành viên, dung lượng | UC-07 → UC-12 | [02-studio.md](02-studio.md) |
| Gói dịch vụ | UC-13 → UC-14 | [03-goi-dich-vu.md](03-goi-dich-vu.md) |
| Album và ảnh | UC-15 → UC-23 | [04-album.md](04-album.md) |
| Gallery và chọn ảnh | UC-24 → UC-29 | [05-gallery.md](05-gallery.md) |
| Thiệp | UC-30 → UC-37 | [06-thiep.md](06-thiep.md) |
| Quản trị nền tảng | UC-38 → UC-43 | [07-nen-tang.md](07-nen-tang.md) |
| Trang công khai và demo | UC-44 → UC-47 | [08-cong-khai.md](08-cong-khai.md) |

## Cách đọc

Mỗi use case có mã ổn định, tác nhân, mục tiêu, luồng chính và quy tắc hệ thống đang áp. Luồng chính là việc người dùng làm xong mục tiêu. Quy tắc là điều kiện khiến việc đó bị từ chối hoặc đi hướng khác.

Tác nhân:

| Tác nhân | Là ai |
| --- | --- |
| Khách | Người mở link album hoặc thiệp, không cần tài khoản PICORA |
| Chủ studio | Thành viên vai trò chủ. Quản lý studio, thương hiệu, thành viên, gói |
| Nhân viên | Thành viên vai trò nhân viên. Quản lý album, ảnh, thiệp, chia sẻ |
| Thành viên studio | Chủ studio hoặc nhân viên |
| Quản trị nền tảng | Tài khoản quản trị PICORA, vào `/platform` |
| Người điền thiệp | Người nhận link riêng để điền nội dung thiệp, không cần tài khoản |

Quy tắc xuyên suốt, áp cho nhiều use case:

- Mỗi studio là một tenant. Thành viên chỉ thấy dữ liệu studio đang đăng nhập.
- Một tài khoản có thể thuộc nhiều studio và chuyển studio trong phiên.
- Studio mới đăng ký ở gói Miễn phí: 5 GB, 10 album, 2 thành viên, 1 thiệp. Pro: 200 GB, album và thiệp không giới hạn, 5 thành viên. Business: 1 TB, album và thiệp không giới hạn, 20 thành viên.
- Gói trả phí tính theo tháng dương lịch và hết hạn vào đầu tháng tiếp theo. Khi hết hạn, studio vẫn đăng nhập và xem được, nhưng không tạo, sửa, tải ảnh, sửa album hay sửa thiệp. Trang gói dịch vụ vẫn mở để nộp tiền. Album đã giao cho khách vẫn xem bình thường.
- Studio bị tạm khóa thì thành viên không đăng nhập được, và khách không xem album.
- Ảnh upload nhận JPG, PNG, WEBP. Link upload gắn đúng studio và album, hết hạn sau 15 phút.

## Mục lục

| Mã | Use case | Tác nhân |
| --- | --- | --- |
| UC-01 | Đăng ký studio | Khách |
| UC-02 | Đăng nhập | Thành viên studio, quản trị nền tảng |
| UC-03 | Đăng xuất | Người đang đăng nhập |
| UC-04 | Đổi hồ sơ và mật khẩu | Người đang đăng nhập |
| UC-05 | Đổi hoặc gỡ ảnh đại diện | Người đang đăng nhập |
| UC-06 | Chuyển studio trong phiên | Thành viên thuộc nhiều studio |
| UC-07 | Sửa tên và địa chỉ studio | Chủ studio |
| UC-08 | Sửa thương hiệu studio | Chủ studio |
| UC-09 | Thêm thành viên | Chủ studio |
| UC-10 | Đổi vai trò thành viên | Chủ studio |
| UC-11 | Gỡ thành viên | Chủ studio |
| UC-12 | Xem dung lượng đã dùng | Thành viên studio |
| UC-13 | Xem gói và gửi xác nhận chuyển khoản | Chủ studio |
| UC-14 | Hủy yêu cầu thanh toán đang chờ | Chủ studio |
| UC-15 | Tạo album | Thành viên studio |
| UC-16 | Sửa thông tin album | Thành viên studio |
| UC-17 | Đổi giao diện album | Thành viên studio |
| UC-18 | Đặt trạng thái album | Thành viên studio |
| UC-19 | Gia hạn ngày xem của album | Thành viên studio |
| UC-20 | Xóa album | Thành viên studio |
| UC-21 | Tải ảnh vào album | Thành viên studio |
| UC-22 | Sắp xếp, chọn bìa và xóa ảnh | Thành viên studio |
| UC-23 | Chia sẻ album cho khách | Thành viên studio |
| UC-24 | Xem gallery | Khách, thành viên studio |
| UC-25 | Mở album có mật khẩu | Khách |
| UC-26 | Tải ảnh | Khách |
| UC-27 | Gửi ảnh yêu thích và yêu cầu sửa | Khách |
| UC-28 | Xem và chốt danh sách khách chọn | Thành viên studio |
| UC-29 | Đánh dấu ảnh đã sửa | Thành viên studio |
| UC-30 | Tạo thiệp | Thành viên studio |
| UC-31 | Sửa thiệp | Thành viên studio |
| UC-32 | Xóa thiệp | Thành viên studio |
| UC-33 | Gắn nhạc cho thiệp | Thành viên studio |
| UC-34 | Tạo ảnh chia sẻ và QR nhận quà | Thành viên studio |
| UC-35 | Xem thiệp đã xuất bản | Khách |
| UC-36 | Gửi lời chúc | Khách |
| UC-37 | Điền nội dung thiệp qua link riêng | Người điền thiệp |
| UC-38 | Xem và tạo studio | Quản trị nền tảng |
| UC-39 | Khóa hoặc mở studio | Quản trị nền tảng |
| UC-40 | Cấu hình tài khoản nhận tiền | Quản trị nền tảng |
| UC-41 | Duyệt hoặc từ chối thanh toán | Quản trị nền tảng |
| UC-42 | Quản lý mẫu thiệp dùng chung | Quản trị nền tảng |
| UC-43 | Quản lý nhạc dùng chung | Quản trị nền tảng |
| UC-44 | Xem mẫu giao diện album | Khách |
| UC-45 | Gửi yêu cầu xem demo | Khách |
| UC-46 | Đọc điều khoản và bảo mật | Khách |
| UC-47 | Khôi phục dữ liệu demo | Chủ studio, quản trị nền tảng |

---

## Tài khoản và phiên

### UC-01 — Đăng ký studio

- **Tác nhân:** Khách.
- **Mục tiêu:** Có studio mới và tài khoản chủ studio để vào trang quản trị.
- **Luồng chính:**
  1. Khách mở `/signup`.
  2. Nhập họ tên, email, mật khẩu, tên studio và địa chỉ studio.
  3. Hệ thống tạo tài khoản, studio ở gói Miễn phí, và gán người đó làm chủ studio.
  4. Khách vào thẳng studio vừa tạo.
- **Quy tắc:** Email phải chưa được dùng. Mật khẩu ít nhất 6 ký tự. Địa chỉ studio là slug duy nhất trên toàn nền tảng. Tên studio và họ tên không được trống.

### UC-02 — Đăng nhập

- **Tác nhân:** Thành viên studio hoặc quản trị nền tảng.
- **Mục tiêu:** Vào đúng không gian làm việc.
- **Luồng chính:**
  1. Người dùng mở `/login` và nhập email, mật khẩu.
  2. Thành viên studio vào studio đang hoạt động đầu tiên của họ.
  3. Quản trị nền tảng vào `/platform`.
- **Quy tắc:** Sai email hoặc mật khẩu thì từ chối, không nói email có tồn tại hay không. Studio bị khóa thì thành viên studio không vào được. Quản trị nền tảng vẫn đăng nhập khi không có studio hoạt động. Có thể ghi nhớ phiên.

### UC-03 — Đăng xuất

- **Tác nhân:** Người đang đăng nhập.
- **Mục tiêu:** Kết thúc phiên trên trình duyệt này.
- **Luồng chính:** Người dùng đăng xuất. Phiên hiện tại bị xóa. Các phiên khác của cùng tài khoản vẫn còn, trừ khi đổi mật khẩu.

### UC-04 — Đổi hồ sơ và mật khẩu

- **Tác nhân:** Người đang đăng nhập.
- **Mục tiêu:** Đổi tên, email, hoặc mật khẩu của chính mình.
- **Luồng chính:**
  1. Người dùng sửa tên hoặc email và lưu.
  2. Khi đổi mật khẩu, nhập mật khẩu hiện tại và mật khẩu mới.
  3. Hệ thống giữ phiên hiện tại và đăng xuất mọi phiên khác.
- **Quy tắc:** Email mới không được trùng tài khoản khác. Mật khẩu mới ít nhất 6 ký tự. Sai mật khẩu hiện tại thì không đổi.

### UC-05 — Đổi hoặc gỡ ảnh đại diện

- **Tác nhân:** Người đang đăng nhập.
- **Mục tiêu:** Có ảnh đại diện mới, hoặc bỏ ảnh hiện tại.
- **Luồng chính:** Trình duyệt cắt ảnh thành hình vuông, thu về 512px, rồi tải lên. Người dùng có thể gỡ ảnh.
- **Quy tắc:** Chỉ nhận ảnh của chính tài khoản, tối đa 2 MB, đúng định dạng ảnh. Ảnh cũ bị xóa khi đổi hoặc gỡ.

### UC-06 — Chuyển studio trong phiên

- **Tác nhân:** Thành viên thuộc từ hai studio trở lên.
- **Mục tiêu:** Làm việc ở studio khác mà không đăng nhập lại.
- **Luồng chính:** Người dùng chọn studio trên sidebar. Dữ liệu quản trị chuyển sang studio đó.
- **Quy tắc:** Chỉ chuyển tới studio mà tài khoản đang là thành viên. Quản trị nền tảng có thể quay về màn quản trị nền tảng, nơi không gắn với một studio.

## Studio, thành viên, dung lượng

### UC-07 — Sửa tên và địa chỉ studio

- **Tác nhân:** Chủ studio.
- **Mục tiêu:** Đổi tên hiển thị hoặc slug dùng trong link khách.
- **Luồng chính:** Chủ studio sửa tên hoặc địa chỉ studio và lưu.
- **Quy tắc:** Chỉ chủ studio, và chỉ khi gói còn hiệu lực. Slug mới phải hợp lệ và chưa bị studio khác dùng. Nhân viên không sửa được.

### UC-08 — Sửa thương hiệu studio

- **Tác nhân:** Chủ studio.
- **Mục tiêu:** Gallery và thiệp của studio dùng đúng logo, màu và khẩu hiệu.
- **Luồng chính:** Chủ studio sửa thiết lập thương hiệu và lưu. Lần xem sau của khách dùng thương hiệu mới.
- **Quy tắc:** Chỉ chủ studio, và chỉ khi gói còn hiệu lực.

### UC-09 — Thêm thành viên

- **Tác nhân:** Chủ studio.
- **Mục tiêu:** Thêm người vào studio với vai trò chủ hoặc nhân viên.
- **Luồng chính:**
  1. Chủ studio nhập email và vai trò.
  2. Nếu email đã có tài khoản, hệ thống gắn tài khoản đó vào studio.
  3. Nếu chưa có, chủ studio nhập họ tên và mật khẩu tạm để tạo tài khoản mới, rồi gắn vào studio.
- **Quy tắc:** Không thêm người đã là thành viên. Không vượt số thành viên của gói. Email phải hợp lệ. Tài khoản mới cần họ tên và mật khẩu ít nhất 6 ký tự. Gói hết hạn thì không thêm được.

### UC-10 — Đổi vai trò thành viên

- **Tác nhân:** Chủ studio.
- **Mục tiêu:** Đổi một thành viên giữa chủ studio và nhân viên.
- **Luồng chính:** Chủ studio chọn vai trò mới và lưu.
- **Quy tắc:** Studio phải còn ít nhất một chủ studio. Không hạ vai trò chủ cuối cùng xuống nhân viên.

### UC-11 — Gỡ thành viên

- **Tác nhân:** Chủ studio.
- **Mục tiêu:** Người đó không còn vào studio này.
- **Luồng chính:** Chủ studio gỡ thành viên. Phiên của người đó tại studio này kết thúc.
- **Quy tắc:** Chủ studio không gỡ chính mình. Không gỡ chủ studio cuối cùng. Tài khoản người bị gỡ vẫn còn nếu họ thuộc studio khác.

### UC-12 — Xem dung lượng đã dùng

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Biết studio đã dùng bao nhiêu so với hạn mức gói, và album nào chiếm dung lượng.
- **Luồng chính:** Thành viên mở trang Lưu trữ, xem tổng đã dùng và phần của từng album.
- **Quy tắc:** Khi dùng từ 80% hạn mức, trang cảnh báo dung lượng sắp đầy. Chủ studio có lối sang trang gói. Trang này chỉ xem, không xóa ảnh.

## Gói dịch vụ

### UC-13 — Xem gói và gửi xác nhận chuyển khoản

- **Tác nhân:** Chủ studio.
- **Mục tiêu:** Chuyển sang gói trả phí, hoặc gia hạn gói đang dùng.
- **Luồng chính:**
  1. Chủ studio mở Gói dịch vụ và chọn gói cần đổi hoặc gia hạn.
  2. Hệ thống hiện VietQR với số tiền và nội dung chuyển khoản.
  3. Chủ studio tải ảnh biên lai.
  4. Yêu cầu ở trạng thái chờ quản trị viên xác nhận.
- **Quy tắc:** Chỉ chủ studio. Ảnh biên lai là JPG, PNG hoặc WEBP, tối đa 10 MB. Gói chưa áp dụng cho đến khi quản trị viên duyệt. Khi gói hết hạn, chủ studio vẫn vào được màn này để nộp tiền.

### UC-14 — Hủy yêu cầu thanh toán đang chờ

- **Tác nhân:** Chủ studio.
- **Mục tiêu:** Rút yêu cầu chưa được duyệt.
- **Luồng chính:** Chủ studio hủy yêu cầu đang chờ. Ảnh biên lai bị xóa.
- **Quy tắc:** Chỉ hủy yêu cầu của studio mình và đang ở trạng thái chờ. Yêu cầu đã duyệt hoặc đã từ chối không hủy bằng thao tác này.

## Album và ảnh

### UC-15 — Tạo album

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Có album mới để đưa ảnh và giao cho khách.
- **Luồng chính:**
  1. Thành viên nhập tên album, tên khách, và các thông tin kèm theo như số điện thoại, dịp chụp, ngày chụp, mô tả, mật khẩu, ngày hết hạn.
  2. Chọn giao diện. Nếu chưa chọn, hệ thống gợi ý theo dịp chụp.
  3. Hệ thống tạo album với slug duy nhất trong studio.
- **Quy tắc:** Tên album và tên khách là bắt buộc. Gói Miễn phí tối đa 10 album. Gói hết hạn thì không tạo được. Ảnh bìa tải kèm lúc tạo phải là JPG, PNG hoặc WEBP hợp lệ.

### UC-16 — Sửa thông tin album

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Cập nhật thông tin khách, mô tả, mật khẩu, hạn xem, cho tải ảnh, hoặc cho khách chọn ảnh.
- **Luồng chính:** Thành viên sửa các trường cần đổi và lưu. Link chia sẻ giữ nguyên.
- **Quy tắc:** Gói hết hạn thì không sửa được. Ngày phải đúng định dạng nếu có nhập. Số ảnh khách được yêu thích tối đa nằm trong khoảng cho phép, hoặc để trống nếu không giới hạn. Bật tải ảnh thì khách thấy nút tải. Tắt thì các nút tải bị ẩn.

### UC-17 — Đổi giao diện album

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Khách thấy bố cục khác, còn ảnh, thông tin và link giữ nguyên.
- **Luồng chính:**
  1. Thành viên mở đổi giao diện từ album hoặc màn chia sẻ.
  2. Xem thử bằng chính ảnh của album, trên khung desktop hoặc mobile.
  3. Chọn giao diện và lưu.
- **Quy tắc:** Chỉ nhận giao diện có trong catalog. Gói hết hạn thì không đổi được.

### UC-18 — Đặt trạng thái album

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Quyết định khách có xem được album hay không.
- **Luồng chính:** Thành viên đặt album là đã xuất bản, bản nháp, hoặc đang ẩn.
- **Quy tắc:** Bản nháp và album đang ẩn thì khách không xem được. Thành viên studio sở hữu album vẫn xem trước được. Gói hết hạn thì không đổi trạng thái được.

### UC-19 — Gia hạn ngày xem của album

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Khách xem album thêm một khoảng ngày.
- **Luồng chính:** Thành viên chọn số ngày gia hạn. Hệ thống cộng vào ngày hết hạn hiện tại. Nếu album đã hết hạn thì cộng từ hôm nay.
- **Quy tắc:** Số ngày mỗi lần nằm từ 1 đến 3650. Không nhập thì lấy 30 ngày. Gói hết hạn thì không gia hạn được.

### UC-20 — Xóa album

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Gỡ album và file ảnh của album đó.
- **Luồng chính:** Thành viên xóa album. Hệ thống xóa album, ảnh gốc, ảnh xem trước, ảnh thu nhỏ và ảnh bìa riêng.
- **Quy tắc:** Gói hết hạn thì không xóa được. Album đã xóa thì link khách không còn mở được.

### UC-21 — Tải ảnh vào album

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Đưa ảnh JPG, PNG hoặc WEBP vào album.
- **Luồng chính:**
  1. Thành viên kéo thả hoặc chọn ảnh ở màn quản lý ảnh.
  2. Trình duyệt tạo bản xem trước và bản thu nhỏ, rồi tải song song tối đa 3 ảnh một lúc.
  3. Hệ thống kiểm tra file và gắn ảnh vào album.
- **Quy tắc:** Không vượt dung lượng gói. File phải đúng chữ ký ảnh JPG, PNG hoặc WEBP. Bản xem trước không hợp lệ thì bị xóa và gallery dùng ảnh gốc. Lỗi mạng được thử lại. Ảnh vẫn lỗi thì có nút thử lại mà không cần chọn lại file. Đóng tab khi còn ảnh đang tải thì trình duyệt cảnh báo. Gói hết hạn thì không tải được.

### UC-22 — Sắp xếp, chọn bìa và xóa ảnh

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Album hiện đúng thứ tự, đúng ảnh bìa, và không còn ảnh thừa.
- **Luồng chính:**
  1. Thành viên kéo đổi thứ tự ảnh.
  2. Chọn ảnh bìa desktop và, nếu cần, ảnh bìa mobile.
  3. Xóa một hoặc nhiều ảnh.
- **Quy tắc:** Ảnh bìa phải thuộc album. File ảnh bị xóa cũng bị xóa khỏi kho. Gói hết hạn thì không sắp xếp, không đổi bìa và không xóa được.

### UC-23 — Chia sẻ album cho khách

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Gửi cho khách một link xem album.
- **Luồng chính:**
  1. Thành viên mở màn chia sẻ của album đã xuất bản.
  2. Sao chép link dạng `/s/{studio}/{album}`.
  3. Nếu album có mật khẩu, gửi kèm mật khẩu cho khách. Mật khẩu lưu dạng văn bản để nhân viên xem lại.
- **Quy tắc:** Slug album chỉ cần duy nhất trong studio. Link cũ `/gallery/{album}` tự chuyển sang link mới khi slug đó xác định được một album. Ảnh xem trước trên Zalo hoặc Facebook lấy từ bìa album. Album có mật khẩu chỉ hiện tiêu đề, không lộ ảnh. Gallery không cho công cụ tìm kiếm lập chỉ mục.

## Gallery và chọn ảnh

### UC-24 — Xem gallery

- **Tác nhân:** Khách, hoặc thành viên của studio sở hữu album.
- **Mục tiêu:** Xem ảnh theo giao diện studio đã chọn.
- **Luồng chính:**
  1. Khách mở link album.
  2. Thấy thương hiệu của studio sở hữu album, ảnh bìa, tên album, tên khách, ngày chụp và lưới ảnh.
  3. Mở lightbox để xem trước sau, chuyển ảnh bằng phím hoặc vuốt.
- **Quy tắc:** Khách chỉ xem album đã xuất bản, còn hạn, của studio đang hoạt động. Bản nháp, album ẩn, album hết hạn, studio bị khóa, hoặc sai slug thì không xem được ảnh. Thành viên của đúng studio xem trước được cả các trạng thái đó. Chân trang ghi vận hành bởi PICORA.

### UC-25 — Mở album có mật khẩu

- **Tác nhân:** Khách.
- **Mục tiêu:** Xem album sau khi nhập đúng mật khẩu.
- **Luồng chính:**
  1. Khách mở link và thấy yêu cầu mật khẩu, chưa thấy ảnh.
  2. Nhập đúng mật khẩu.
  3. Trình duyệt giữ token mở khóa cho lần xem này.
- **Quy tắc:** Sai mật khẩu không cấp token. Mỗi IP và mỗi album bị giới hạn 10 lần thử trong 10 phút. Thành viên studio xem trước không cần mật khẩu.

### UC-26 — Tải ảnh

- **Tác nhân:** Khách.
- **Mục tiêu:** Lấy ảnh gốc về máy.
- **Luồng chính:**
  1. Với album cho phép tải, khách tải một ảnh hoặc tải cả album thành file ZIP.
  2. ZIP dùng ảnh gốc. Nếu một ảnh không tải được, file ZIP vẫn tạo và ghi chú ảnh đó.
- **Quy tắc:** Album tắt cho phép tải thì không hiện nút tải. Ảnh trong lightbox và lưới dùng bản xem trước. Ảnh gốc chỉ dùng khi tải.

### UC-27 — Gửi ảnh yêu thích và yêu cầu sửa

- **Tác nhân:** Khách.
- **Mục tiêu:** Báo studio biết ảnh muốn giữ và ảnh cần chỉnh.
- **Luồng chính:**
  1. Album phải bật cho khách chọn ảnh, và khách đang xem được album.
  2. Khách thả tim những ảnh yêu thích. Số tim có thể bị giới hạn.
  3. Khách ghi yêu cầu sửa trên từng ảnh, bằng cách gõ hoặc chọn gợi ý.
  4. Thêm ghi chú chung và gửi cho studio. Cần ít nhất một ảnh yêu thích hoặc một yêu cầu sửa.
  5. Gửi lại thì thay danh sách trước đó.
- **Quy tắc:** Bản nháp trên trình duyệt còn sau khi tải lại trang. Chỉ gửi được ảnh thuộc đúng album. Danh sách đã chốt thì khách không sửa được. Chế độ xem trước của studio không gửi lựa chọn. Yêu thích và cần sửa là hai danh sách riêng. Ảnh không cần thả tim vẫn ghi được yêu cầu sửa.

### UC-28 — Xem và chốt danh sách khách chọn

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Làm việc với lựa chọn khách đã gửi.
- **Luồng chính:**
  1. Studio thấy thông báo số ảnh yêu thích và số ảnh cần sửa.
  2. Ở quản lý ảnh, lọc tất cả, yêu thích, hoặc cần sửa.
  3. Sao chép tên file hoặc tải danh sách dạng văn bản.
  4. Chốt danh sách để khách không sửa nữa, hoặc mở lại để khách sửa.
  5. Có thể xóa toàn bộ lựa chọn của album.
- **Quy tắc:** Mỗi album có một danh sách lựa chọn. Gói hết hạn thì không chốt, không mở lại và không xóa được.

### UC-29 — Đánh dấu ảnh đã sửa

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Trả ảnh đã chỉnh và báo cho khách.
- **Luồng chính:**
  1. Với ảnh đang có yêu cầu sửa, thành viên đánh dấu đã sửa.
  2. Có thể tải file mới thay ảnh gốc. Vị trí, tên, tim và yêu cầu được giữ. File cũ bị xóa.
  3. Có thể để lời nhắn. Khách thấy nhãn đã sửa và lời nhắn.
  4. Sao chép tin nhắn có sẵn kèm link album để gửi khách qua kênh khác.
  5. Có thể hoàn tác trạng thái đã sửa.
- **Quy tắc:** Không có email hay SMS tự động. Nếu khách sửa yêu cầu và gửi lại, ảnh đó quay về cần sửa. Gói hết hạn thì không đánh dấu và không thay file được.

## Thiệp

Thiệp có ba loại: cưới, kỷ yếu, sinh nhật. Loại chọn lúc tạo, không đổi sau. Hạn mức gói đếm chung. Chi tiết trường và mẫu nằm ở [06-thiep.md](06-thiep.md).

### UC-30 — Tạo thiệp

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Có thiệp cưới, thiệp kỷ yếu hoặc thiệp sinh nhật, có thể gắn album ảnh của studio.
- **Luồng chính:**
  1. Thành viên chọn loại thiệp, rồi chọn mẫu đúng loại đó.
  2. Nhập trường bắt buộc của loại: cưới cần tên chú rể và cô dâu; kỷ yếu cần tên lớp, trường và niên khóa; sinh nhật cần tên người được mừng và ngày tiệc.
  3. Nhập lịch, địa điểm, bản đồ, lời mời, ảnh và nhạc nếu mẫu yêu cầu, chọn nháp hoặc xuất bản.
  4. Hệ thống tạo thiệp với đường dẫn duy nhất trong studio. Link điền có sau khi lưu.
- **Quy tắc:** Trường bắt buộc phụ thuộc loại. Gói Miễn phí tối đa 1 thiệp cho cả ba loại. Mẫu phải còn mở và cùng loại. Ảnh trên thiệp phải thuộc album của studio nếu có chọn album. Liên kết bản đồ phải là `https`. Gói hết hạn thì không tạo được.

### UC-31 — Sửa thiệp

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Cập nhật nội dung, mẫu, trạng thái hoặc album gắn với thiệp.
- **Luồng chính:** Thành viên sửa và lưu. Không đổi được loại thiệp. Khách xem bản đã xuất bản thấy nội dung mới.
- **Quy tắc:** Cùng các ràng buộc nội dung như lúc tạo. Gói hết hạn thì không sửa được. Thiệp nháp không phải bản khách đang xem công khai.

### UC-32 — Xóa thiệp

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Gỡ thiệp không còn dùng.
- **Luồng chính:** Thành viên xóa thiệp. Link công khai của thiệp không còn mở được.
- **Quy tắc:** Gói hết hạn thì không xóa được.

### UC-33 — Gắn nhạc cho thiệp

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Thiệp phát một bài nhạc nền.
- **Luồng chính:** Thành viên chọn bài trong thư viện nền tảng, chọn bài studio đã tải, hoặc tải file nhạc mới của studio.
- **Quy tắc:** Nhạc phải là file đã lưu trong hệ thống hoặc một URL `https` hợp lệ. Bài trong thư viện nền tảng do quản trị nền tảng quản lý.

### UC-34 — Tạo ảnh chia sẻ và QR nhận quà

- **Tác nhân:** Thành viên studio.
- **Mục tiêu:** Có ảnh để gửi thiệp, và có mã QR nhận quà trên thiệp.
- **Luồng chính:**
  1. Thành viên tạo ảnh chia sẻ từ nội dung thiệp.
  2. Gắn QR: cưới thì mừng cưới nhà trai hoặc nhà gái; kỷ yếu thì quỹ lớp; sinh nhật thì mừng tuổi hoặc quà.
- **Quy tắc:** QR phải là ảnh hợp lệ thuộc đúng studio, hoặc VietQR từ ngân hàng và số tài khoản. Có thể ẩn phần nhận quà. Gói hết hạn thì không tạo mới được.

### UC-35 — Xem thiệp đã xuất bản

- **Tác nhân:** Khách.
- **Mục tiêu:** Xem thiệp studio đã giao, đúng loại cưới, kỷ yếu hoặc sinh nhật.
- **Luồng chính:** Khách mở `/i/{studio}/{slug}`, xem nội dung, ảnh, lịch trình và nhạc của thiệp đang xuất bản.
- **Quy tắc:** Thiệp nháp hoặc studio không còn hoạt động thì khách không xem bản công khai. Có trang mẫu thiệp, nhóm theo loại, để xem mẫu trước khi dùng.

### UC-36 — Gửi lời chúc

- **Tác nhân:** Khách.
- **Mục tiêu:** Để lại lời chúc hoặc lưu bút trên thiệp đã xuất bản.
- **Luồng chính:**
  1. Khách nhập tên và nội dung.
  2. Mục đó xuất hiện trong sổ của thiệp. Thiệp kỷ yếu gọi là lưu bút; cưới và sinh nhật gọi là lời chúc.
- **Quy tắc:** Cần cả tên và nội dung. Một khách bị giới hạn số lần gửi trong một khoảng thời gian. Chỉ thiệp đã xuất bản của studio đang hoạt động nhận lời chúc. Sổ hiển thị tối đa 100 mục mới nhất.

### UC-37 — Điền nội dung thiệp qua link riêng

- **Tác nhân:** Người điền thiệp.
- **Mục tiêu:** Cập nhật thông tin thiệp mà không cần tài khoản studio.
- **Luồng chính:**
  1. Studio gửi link `/f/{token}`.
  2. Người nhận mở form đúng loại thiệp, sửa các mục được phép và có thể tải QR nhận quà.
  3. Lưu. Studio thấy nội dung đã đổi và lần sửa gần nhất.
- **Quy tắc:** Token xác định đúng một thiệp. Studio không còn hoạt động thì form không nhận nội dung mới. Gửi lại không có gì đổi thì nội dung giữ nguyên. Hệ thống giữ lịch sử các nhóm trường đã sửa, tối đa 20 lần.

## Quản trị nền tảng

### UC-38 — Xem và tạo studio

- **Tác nhân:** Quản trị nền tảng.
- **Mục tiêu:** Biết studio nào đang có, gói nào, hạn nào, và lập studio mới khi cần.
- **Luồng chính:**
  1. Quản trị viên mở `/platform` và xem danh sách studio.
  2. Tạo studio mới cùng tài khoản chủ khi studio không tự đăng ký.
- **Quy tắc:** Chỉ tài khoản quản trị nền tảng vào được các việc trong nhóm này.

### UC-39 — Khóa hoặc mở studio

- **Tác nhân:** Quản trị nền tảng.
- **Mục tiêu:** Ngừng hoặc cho phép một studio hoạt động.
- **Luồng chính:** Quản trị viên khóa studio, hoặc mở lại studio đã khóa.
- **Quy tắc:** Studio bị khóa thì thành viên không đăng nhập được và album tạm ẩn với khách. Mở lại thì đăng nhập và album đã xuất bản hoạt động trở lại.

### UC-40 — Cấu hình tài khoản nhận tiền

- **Tác nhân:** Quản trị nền tảng.
- **Mục tiêu:** VietQR của mọi studio trỏ vào đúng tài khoản ngân hàng.
- **Luồng chính:** Quản trị viên nhập ngân hàng, số tài khoản, tên chủ tài khoản và tiền tố nội dung chuyển khoản.
- **Quy tắc:** Số tài khoản từ 4 đến 32 ký tự chữ hoặc số. Thiếu ngân hàng, số tài khoản hoặc tên chủ tài khoản thì không lưu. Tiền tố trống thì dùng `PICORA`.

### UC-41 — Duyệt hoặc từ chối thanh toán

- **Tác nhân:** Quản trị nền tảng.
- **Mục tiêu:** Quyết định yêu cầu chuyển khoản của studio có được áp gói hay không.
- **Luồng chính:**
  1. Quản trị viên xem yêu cầu đang chờ, kèm ảnh biên lai.
  2. Duyệt: studio chuyển sang gói đã chọn và có ngày hết hạn mới.
  3. Hoặc từ chối, kèm ghi chú.
- **Quy tắc:** Mỗi yêu cầu chỉ xử lý một lần khi còn trạng thái chờ. Duyệt ghi người duyệt và thời điểm duyệt. Nếu studio đang vượt hạn mức của gói mới, hệ thống trả cảnh báo xung đột cùng kết quả duyệt.

### UC-42 — Quản lý mẫu thiệp dùng chung

- **Tác nhân:** Quản trị nền tảng.
- **Mục tiêu:** Studio chỉ chọn được các mẫu thiệp còn đưa ra dùng.
- **Luồng chính:** Quản trị viên sửa thông tin mẫu, gán loại cưới / kỷ yếu / sinh nhật, đổi thứ tự, tải hoặc gỡ ảnh bìa, và gỡ mẫu khỏi danh sách chọn.
- **Quy tắc:** Mẫu đã gỡ thì studio không chọn cho thiệp mới. Tạo thiệp chỉ hiện mẫu còn mở và cùng loại.

### UC-43 — Quản lý nhạc dùng chung

- **Tác nhân:** Quản trị nền tảng.
- **Mục tiêu:** Có thư viện nhạc để studio gắn vào thiệp.
- **Luồng chính:** Quản trị viên tải bài, sửa thông tin bài, hoặc xóa bài khỏi thư viện.
- **Quy tắc:** Studio chọn từ thư viện này hoặc từ nhạc riêng của studio.

## Trang công khai và vận hành demo

### UC-44 — Xem mẫu giao diện album

- **Tác nhân:** Khách.
- **Mục tiêu:** Xem một giao diện album với dữ liệu mẫu trước khi studio chọn.
- **Luồng chính:** Khách mở `/templates/{id}/demo` của một trong bốn giao diện: Wedding Luxury, Editorial Magazine, Masonry Gallery, Dark Cinematic.

### UC-45 — Gửi yêu cầu xem demo

- **Tác nhân:** Khách.
- **Mục tiêu:** Nhờ PICORA liên hệ để xem demo.
- **Luồng chính:** Khách nhập tên studio, người liên hệ, số điện thoại, email, thời gian mong muốn và ghi chú. Hệ thống lưu yêu cầu.
- **Quy tắc:** Các trường liên hệ là bắt buộc và phải đúng dạng. Một địa chỉ gửi quá nhiều lần trong thời gian ngắn thì bị từ chối tạm thời.

### UC-46 — Đọc điều khoản và bảo mật

- **Tác nhân:** Khách.
- **Mục tiêu:** Đọc điều khoản sử dụng hoặc cách PICORA xử lý dữ liệu.
- **Luồng chính:** Khách mở `/dieu-khoan` hoặc `/bao-mat` và đọc nội dung trang.

### UC-47 — Khôi phục dữ liệu demo

- **Tác nhân:** Chủ studio hoặc quản trị nền tảng.
- **Mục tiêu:** Đưa toàn bộ nền tảng về bộ dữ liệu mẫu.
- **Luồng chính:** Người dùng bấm khôi phục dữ liệu demo trong phần cài đặt studio.
- **Quy tắc:** Chỉ chạy khi máy chủ bật cho phép khôi phục demo. Thao tác xóa cả studio tự đăng ký và ảnh đã tải lên, rồi nạp lại dữ liệu mẫu. Nhân viên thường không thực hiện được.

## Quyết định đã chốt

- Mang toàn bộ 47 use case sang hệ thống mới.
- Thiệp gồm ba loại: cưới, kỷ yếu, sinh nhật. Cùng nhóm UC-30 → UC-37, hạn mức gói đếm chung.
- Mỗi nhóm có một file đặc tả riêng, gồm màn hình, dữ liệu, luồng và các trường hợp bị từ chối.
- Không lập cột ánh xạ sang chức năng đang có của hệ thống mới.
- Tên hệ thống mới chưa có. Trong tài liệu, hệ thống nguồn được gọi là PICORA.
