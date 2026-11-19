# TRIỂN KHAI CƠ CHẾ THÔNG BÁO VÀ BẮT BUỘC CẬP NHẬT ỨNG DỤNG

## 1. Mục tiêu

Triển khai cơ chế kiểm tra và quản lý cập nhật cho dự án `fav_yt_songs`.

Thông tin dự án:

- Frontend: Angular.
- Hosting: Firebase Hosting.
- Version ứng dụng: lấy từ `package.json.version`.
- Quy trình build và deploy production hiện tại: sử dụng `deploy.sh`.
- Không thay đổi `deploy.sh`.

Chính sách cập nhật đã được quyết định:

1. **Cập nhật thông thường:** Khi có phiên bản mới, ứng dụng thông báo cho người dùng. Người dùng được quyền cập nhật ngay hoặc tiếp tục sử dụng phiên bản hiện tại.
2. **Cập nhật bắt buộc:** Khi có phiên bản không còn được phép sử dụng, ứng dụng phải yêu cầu người dùng cập nhật trước khi tiếp tục sử dụng.

Không mặc định mọi phiên bản mới đều bắt buộc cập nhật.

## 2. Nguyên tắc triển khai

- Trước tiên phải khảo sát source code và cấu hình hiện tại.
- Ưu tiên sử dụng các API và cơ chế có sẵn của Angular.
- Không thêm thư viện hoặc dependency nếu không thực sự cần thiết.
- Không triển khai một hệ thống quản lý release phức tạp.
- Không thay đổi cách đánh version hiện tại.
- Không thay đổi `package.json.version` ngoài yêu cầu release riêng.
- Không sửa `deploy.sh`.
- Không tự ý thay đổi Firebase configuration ngoài phạm vi cần thiết.
- Không làm ảnh hưởng đến chức năng hiện có của ứng dụng.
- Phải phân biệt rõ phiên bản ứng dụng đang chạy với chính sách cập nhật được công bố trên Hosting.

## 3. Khảo sát trước khi triển khai

Kiểm tra các thành phần sau:

1. Phiên bản Angular và cấu trúc dự án.
2. Cách khai báo và sử dụng `package.json.version`.
3. Cấu hình Angular build.
4. Cấu hình Firebase Hosting trong `firebase.json`.
5. Cách quản lý static assets và cache.
6. Dự án đã cài đặt và đăng ký Angular Service Worker hay chưa.
7. Cách khởi tạo ứng dụng, các service và component liên quan.
8. Cơ chế xử lý lỗi mạng và thông báo hiện có.

Đặc biệt, phải xác định liệu Angular Service Worker có thực sự cần thiết hay không.

Nếu dự án đã sử dụng Service Worker, hãy tận dụng và mở rộng cơ chế hiện có.

Nếu chưa sử dụng, hãy đánh giá lợi ích và chi phí trước khi bổ sung. Không tự động đưa Service Worker vào chỉ vì cần kiểm tra phiên bản mới.

Sau khi khảo sát, trình bày kiến trúc triển khai dự kiến và những file cần thay đổi.

## 4. Thiết kế quản lý chính sách cập nhật

Cần có một nguồn dữ liệu chính sách cập nhật được ứng dụng truy vấn từ Firebase Hosting.

Đề xuất sử dụng một file JSON riêng, ví dụ:

`update-policy.json`

File này chứa thông tin:

- `latestVersion`: phiên bản production mới nhất.
- `minSupportedVersion`: phiên bản thấp nhất còn được phép sử dụng.
- `message`: thông báo cập nhật tùy chọn.

Ví dụ:

```json
{
  "latestVersion": "1.3.0",
  "minSupportedVersion": "1.2.0",
  "message": "Phiên bản mới có một số cải tiến và sửa lỗi."
}
```

Quy tắc:

- Nếu phiên bản đang chạy nhỏ hơn `latestVersion` nhưng vẫn lớn hơn hoặc bằng `minSupportedVersion`: thông báo cập nhật thông thường.
- Nếu phiên bản đang chạy nhỏ hơn `minSupportedVersion`: bắt buộc cập nhật.
- Nếu phiên bản đang chạy bằng `latestVersion`: không thông báo cập nhật.
- Nếu phiên bản đang chạy lớn hơn `latestVersion`: không tự động yêu cầu cập nhật. Ghi log để hỗ trợ điều tra nếu cần.

Phải sử dụng Semantic Versioning để so sánh version. Không so sánh version bằng chuỗi thông thường.

Phải kiểm tra tính hợp lệ của dữ liệu JSON trước khi sử dụng.

Nếu không thể tải file chính sách hoặc dữ liệu không hợp lệ:

- Không được tự động khóa ứng dụng.
- Không được tự động kết luận rằng người dùng phải cập nhật.
- Ghi nhận lỗi phù hợp và thử lại theo cơ chế hợp lý.

File chính sách phải được cấu hình cache phù hợp để người dùng không tiếp tục nhận chính sách cũ sau khi quản trị viên thay đổi.

Nếu có thể, hãy cấu hình riêng `Cache-Control: no-cache` hoặc chính sách tương đương cho file này.

Không được áp dụng cache ngắn hạn cho toàn bộ static assets chỉ để giải quyết vấn đề này.

## 5. Cơ chế thông báo cập nhật

### 5.1. Cập nhật thông thường

Khi phát hiện có phiên bản mới:

- Hiển thị thông báo rõ ràng.
- Hiển thị phiên bản hiện tại và phiên bản mới.
- Cho phép người dùng chọn cập nhật ngay.
- Cho phép người dùng bỏ qua hoặc đóng thông báo.
- Không làm gián đoạn thao tác hiện tại.

Không hiển thị thông báo lặp lại liên tục trong cùng một phiên sử dụng.

### 5.2. Cập nhật bắt buộc

Khi phiên bản đang chạy nhỏ hơn `minSupportedVersion`:

- Hiển thị giao diện yêu cầu cập nhật.
- Không cho phép người dùng bỏ qua.
- Không cho phép đóng thông báo để tiếp tục sử dụng ứng dụng.
- Cung cấp thao tác cập nhật và tải lại ứng dụng.
- Không được để người dùng tiếp tục sử dụng chức năng chính khi chưa cập nhật thành công.

Cần xử lý trường hợp người dùng không có kết nối mạng hoặc cập nhật thất bại. Phải thông báo rõ nguyên nhân và cho phép thử lại.

## 6. Cơ chế tải và kích hoạt phiên bản mới

Phải xác định cách ứng dụng thực sự chuyển sang phiên bản mới sau khi người dùng chọn cập nhật.

Nếu sử dụng Angular Service Worker:

- Tận dụng `SwUpdate` và các API tương ứng.
- Xử lý sự kiện phát hiện phiên bản mới.
- Xử lý trường hợp phiên bản mới đã sẵn sàng.
- Chỉ reload khi phiên bản mới đã sẵn sàng.
- Tránh reload liên tục hoặc tạo vòng lặp tải lại.
- Xử lý lỗi tải phiên bản mới.

Nếu không sử dụng Angular Service Worker:

- Đề xuất cơ chế reload phù hợp với Angular và Firebase Hosting.
- Đảm bảo người dùng không tiếp tục sử dụng bundle cũ do cache.
- Không khẳng định rằng reload trang luôn đảm bảo tải được phiên bản mới nếu cấu hình cache chưa đáp ứng.

Không được chỉ hiển thị thông báo rồi reload một cách tùy tiện mà không kiểm tra trạng thái cập nhật.

## 7. Tần suất kiểm tra

Thiết kế cơ chế kiểm tra chính sách:

- Khi ứng dụng khởi động.
- Định kỳ trong thời gian ứng dụng đang mở.
- Khi người dùng quay lại tab ứng dụng sau một khoảng thời gian không hoạt động.

Không gửi request liên tục.

Có thể sử dụng một khoảng thời gian kiểm tra hợp lý, chẳng hạn 5 phút, nhưng phải căn cứ vào cấu trúc và nhu cầu thực tế của dự án.

Phải tránh tạo nhiều timer hoặc nhiều request song song không cần thiết.

## 8. Quy trình quản lý khi phát hành

Cơ chế cập nhật phải phù hợp với quy trình release hiện tại.

Version ứng dụng vẫn lấy từ `package.json.version`.

Khi phát hành phiên bản mới:

1. Cập nhật `package.json.version` theo quy trình release.
2. Cập nhật CHANGELOG.
3. Cập nhật `latestVersion` trong `update-policy.json` tương ứng với phiên bản sắp phát hành.
4. Chỉ thay đổi `minSupportedVersion` khi thực sự muốn loại bỏ các phiên bản cũ.
5. Build và deploy bằng `./deploy.sh`.

Ví dụ:

Phát hành `1.3.0`, vẫn cho phép người dùng sử dụng từ `1.2.0`:

```json
{
  "latestVersion": "1.3.0",
  "minSupportedVersion": "1.2.0",
  "message": "Đã có phiên bản mới."
}
```

Sau này, khi cần bắt buộc mọi người nâng cấp lên ít nhất `1.3.0`:

```json
{
  "latestVersion": "1.3.0",
  "minSupportedVersion": "1.3.0",
  "message": "Vui lòng cập nhật để tiếp tục sử dụng."
}
```

Việc tăng `minSupportedVersion` là quyết định riêng của người phát hành, không được tự động thực hiện theo mỗi lần tăng version.

Nếu cần thay đổi quy trình release để cập nhật chính sách này, hãy đề xuất rõ ràng. Không tự ý sửa workflow release hiện tại.

## 9. Kiểm thử bắt buộc

Phải kiểm thử ít nhất các tình huống:

| Phiên bản đang chạy | latestVersion | minSupportedVersion | Kết quả |
|---|---|---|---|
| 1.2.0 | 1.2.0 | 1.2.0 | Không thông báo |
| 1.2.0 | 1.3.0 | 1.2.0 | Thông báo thông thường |
| 1.1.0 | 1.3.0 | 1.2.0 | Bắt buộc cập nhật |
| 1.3.0 | 1.3.0 | 1.2.0 | Không thông báo |
| 1.4.0 | 1.3.0 | 1.2.0 | Không yêu cầu cập nhật |

Ngoài ra phải kiểm thử:

- Không tải được file chính sách.
- File JSON không hợp lệ.
- Version không hợp lệ.
- Người dùng đóng thông báo cập nhật thông thường.
- Người dùng chọn cập nhật.
- Cập nhật thất bại.
- Người dùng mất mạng.
- Người dùng mở ứng dụng từ phiên bản cũ sau khi đã deploy phiên bản mới.
- Chính sách bắt buộc cập nhật được thay đổi trong khi ứng dụng đang mở.

## 10. Tiêu chí hoàn thành

Sau khi triển khai, báo cáo:

1. Kiến trúc đã chọn và lý do.
2. Cách ứng dụng xác định version hiện tại.
3. Cách ứng dụng lấy chính sách cập nhật.
4. Cách phát hiện phiên bản mới.
5. Cách thực hiện cập nhật thông thường.
6. Cách thực hiện cập nhật bắt buộc.
7. Những file đã tạo hoặc chỉnh sửa.
8. Các thay đổi cấu hình Firebase Hosting.
9. Kết quả kiểm thử.
10. Hướng dẫn thao tác khi phát hành phiên bản mới và khi muốn bắt buộc người dùng cập nhật.

Không được tuyên bố hoàn thành nếu chỉ mới tạo giao diện thông báo mà chưa triển khai cơ chế kiểm tra và chuyển sang phiên bản mới thực sự.

Nếu phát hiện vấn đề kiến trúc hoặc yêu cầu cần quyết định thêm, hãy trình bày và chờ xác nhận trước khi thực hiện thay đổi có ảnh hưởng lớn.

Mục tiêu cuối cùng là một cơ chế cập nhật đơn giản, đáng tin cậy, dễ vận hành và phù hợp với quy trình phát hành hiện tại của dự án.