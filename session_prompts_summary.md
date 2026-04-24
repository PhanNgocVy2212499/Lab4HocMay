# Tổng hợp các Prompts trong phiên làm việc xây dựng Simple Blog

Tài liệu này ghi lại toàn bộ các yêu cầu (prompts) của người dùng đã được sử dụng để hướng dẫn AI xây dựng ứng dụng Simple Blog từ đầu đến cuối.

## 1. Khởi tạo và Lập kế hoạch
**Prompt:**
> Phân tích nội dung file SPEC.md, giúp tôi làm rõ yêu cầu và lên kế hoạch chi tiết để thực hiện dự án này.

---

## 2. Triển khai giai đoạn đầu
**Prompt:**
> Làm đi. (Xác nhận bắt đầu thực hiện giai đoạn 1-5 của kế hoạch ban đầu)

---

## 3. Cấu hình môi trường và Hướng dẫn học tập
**Prompt:**
> Hãy biên soạn tài liệu hướng dẫn cấu hình môi trường dev cho dự án này, tôi là 1 sinh viên mới bắt đầu học về NextJS và Supabase.

**Prompt:**
> Create file Setup_guide.md for me.

---

## 4. Mở rộng tính năng Admin Dashboard
**Prompt:**
> Xây dựng trang quản lý cho dự án này, trang quản lý có các chức năng dự kiến sau:
> - Trang dashboard hiển thị số liệu tổng hợp, sơ đồ,...
> - Trang quản lý danh mục
> - Trang quản lý bài viết
> - Trang quản lý bình luận
> - Trang quản lý người dùng
> - ...
> - Đề xuất thêm nếu cần thiết
> - Giúp tôi phân tích, làm rõ yêu cầu và lên kế hoạch thực hiện. Đồng thời cập nhật nội dung phân tích vào tập tin SPEC.md.

---

## 5. Điều chỉnh logic Phân quyền (RBAC)
**Prompt:**
> Chỉ có admin có quyền viết bài, người dùng chỉ xem bài viết, người dùng có thể đăng nhập để lưu lại các bài viết đã xem.

---

## 6. Giải đáp thắc mắc về Database
**Prompt:**
> Sao trong bảng vẫn chưa thấy vai trò role để tôi chuyển thành admin? (Giải đáp về việc chạy SQL Migration trên Supabase Dashboard)

---

## 7. Chức năng nạp dữ liệu mẫu (Seed Data)
**Prompt:**
> Đọc và phân tích hệ thống, các bảng lưu trữ dữ liệu trong supabase, sau đó lên kế hoạch xây dựng chức năng seed data.

---

## 8. Trích xuất yêu cầu từ tài liệu PDF
**Prompt:**
> Now read bai-thuc-hanh-04.pdf again and create md about all prompt inside file pdf.

---

## 9. Tổng kết phiên làm việc
**Prompt:**
> Tổng hợp các prompt vào file md cho tôi.
