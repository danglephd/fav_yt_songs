# QUY TRÌNH RELEASE – FAV_YT_SONGS

## 1. Mục tiêu

Quản lý version và CHANGELOG cho mỗi lần phát hành production.

Mỗi lần deploy production thành công tương ứng với một release version mới.

## 2. Quy tắc

- Branch sử dụng luôn là `main`.
- Mặc định `main` đã được push lên remote. Không cần kiểm tra hoặc thực hiện push source code trước khi bắt đầu quy trình.
- Version chính thức duy nhất lấy từ `package.json.version`.
- Sử dụng Semantic Versioning: MAJOR.MINOR.PATCH.
- `CHANGELOG.md` là lịch sử thay đổi chính thức.
- Không tự ý thay đổi version hoặc nội dung CHANGELOG khi chưa được phê duyệt.
- Không sửa đổi `deploy.sh`.

## 3. Quy trình thực hiện

### Bước 1 – Phân tích và đề xuất

Đọc và kiểm tra:

- `package.json`
- `CHANGELOG.md`
- Git history kể từ release gần nhất.
- Git tags hiện có.

Thực hiện:

1. Xác định version hiện tại.
2. Tổng hợp những thay đổi kể từ release gần nhất.
3. Đề xuất version tiếp theo theo Semantic Versioning.
4. Soạn nội dung CHANGELOG cho release mới.

Trình bày cho người dùng:

- Version hiện tại.
- Version đề xuất.
- Lý do tăng version.
- Nội dung CHANGELOG dự kiến.

**Dừng và chờ người dùng phê duyệt. Không sửa file ở bước này.**

### Bước 2 – Thực hiện release sau khi được phê duyệt

Sau khi người dùng đồng ý, thực hiện tuần tự:

1. Cập nhật `package.json.version`.
2. Cập nhật `CHANGELOG.md`.
3. Commit hai file với message:

   `chore(release): prepare vX.Y.Z`

4. Push commit release lên `origin main`.
5. Chạy:

   `./deploy.sh`

6. Kiểm tra kết quả deployment production.
7. Chỉ khi deploy thành công mới tạo annotated Git tag:

   `git tag -a vX.Y.Z -m "Release vX.Y.Z"`

8. Push Git tag lên remote:

   `git push origin vX.Y.Z`

### Bước 3 – Báo cáo

Thông báo:

- Version đã phát hành.
- Nội dung thay đổi chính.
- Git commit.
- Git tag.
- Kết quả deployment.
- Production URL.

Chỉ xác nhận RELEASE SUCCESSFUL khi deployment và việc ghi nhận Git tag đều thành công.

## 4. Xử lý lỗi

- Nếu cập nhật file hoặc commit thất bại: dừng và báo cáo.
- Nếu push commit thất bại: không deploy.
- Nếu build hoặc deploy thất bại: không tạo Git tag.
- Nếu deploy thành công nhưng tạo hoặc push tag thất bại: không deploy lại. Báo cáo và chờ xử lý việc ghi nhận release.
- Không tự ý rollback production.
- Không tự ý reset, xóa commit hoặc ghi đè Git tag.

## 5. Giới hạn

- Không thay đổi `deploy.sh`.
- Không thay đổi Firebase configuration.
- Không thêm dependency.
- Không triển khai version.json hoặc update checker.
- Không tự ý thay đổi source code.
- Không tự động quyết định version thay cho người dùng.

Luôn thực hiện bước phân tích và trình bày trước. Chỉ thực hiện các thao tác ghi file, Git và deployment sau khi người dùng phê duyệt rõ ràng.

Đọc docs/engineering/release-workflow.md.
Chuẩn bị release version tiếp theo.
Chỉ phân tích và đề xuất, chưa thực hiện.