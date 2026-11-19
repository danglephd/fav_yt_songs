# CHANGELOG

## [0.1.0] - 2026-11-19

### Added
- Kiểm tra chính sách cập nhật khi ứng dụng khởi động.
- Kiểm tra định kỳ sau 5 phút và khi người dùng quay lại tab.
- Banner thông báo cập nhật thông thường.
- Màn hình bắt buộc cập nhật cho các phiên bản không còn được hỗ trợ.
- Cơ chế tạo `app-version.json` từ `package.json.version`.
- Cấu hình cache không lưu cho manifest cập nhật và `index.html`.

### Changed
- Production build tự tạo thông tin phiên bản ứng dụng.
- Firebase Hosting thêm cache header cho `app-version.json`, `update-policy.json` và `index.html`.

### Technical
- Thêm so sánh Semantic Versioning cho thiết lập cập nhật.
- Xử lý khi không tải được chính sách hoặc dữ liệu JSON không hợp lệ.
- Không khóa ứng dụng nếu policy update không hợp lệ.