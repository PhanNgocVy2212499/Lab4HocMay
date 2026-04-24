# Dự án Simple Blog - Đặc tả kỹ thuật (Cập nhật Phân quyền)

## 1. Tổng quan
Ứng dụng Blog chuyên biệt: Chỉ Admin mới có quyền biên tập nội dung. Người dùng đóng vai trò là độc giả, có thể tương tác (bình luận) và lưu trữ bài viết yêu thích.

## 2. Cấu trúc dữ liệu bổ sung

### 2.1. Bảng `saved_posts` (Lưu bài viết)
*   **id**: UUID (Primary Key)
*   **user_id**: UUID (Foreign Key -> `profiles.id`)
*   **post_id**: UUID (Foreign Key -> `posts.id`)
*   **created_at**: TIMESTAMPTZ

## 3. Phân quyền chi tiết (RBAC)

| Chức năng | Public | User | Admin |
| :--- | :---: | :---: | :---: |
| Xem bài viết (Published) | ✅ | ✅ | ✅ |
| Xem bài viết (Draft) | ❌ | ❌ | ✅ |
| Viết / Sửa / Xóa bài viết | ❌ | ❌ | ✅ |
| Quản lý Danh mục | ❌ | ❌ | ✅ |
| Bình luận | ❌ | ✅ | ✅ |
| Lưu bài viết | ❌ | ✅ | ✅ |
| Quản trị hệ thống | ❌ | ❌ | ✅ |

## 4. Chính sách bảo mật (RLS)

### 4.1. Bảng `posts`
*   **INSERT/UPDATE/DELETE**: Chỉ kiểm tra `role = 'admin'` trong bảng `profiles`.

### 4.2. Bảng `saved_posts`
*   **SELECT**: Chỉ người dùng xem được danh sách bài viết đã lưu của chính mình.
*   **INSERT**: Người dùng đã xác thực.
*   **DELETE**: Chỉ chủ sở hữu.

## 5. Cấu trúc URL cập nhật

| Trang | URL | Mô tả |
| :--- | :--- | :--- |
| Dashboard User | `/dashboard` | Hiển thị danh sách **Bài viết đã lưu** |
| Admin Posts | `/admin/posts` | Nơi duy nhất để quản lý nội dung bài viết |
