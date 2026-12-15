# Supabase và quyền quản trị của Thám Văn

## Cấu hình

Dự án dùng `@supabase/supabase-js` 2.118.0 và `@supabase/ssr` 0.12.7. Đặt `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` trong `.env.local` và trên máy chủ triển khai. Chọn cả hai từ cùng dự án Supabase.

Đặt `SUPABASE_SECRET_KEY` trên máy chủ cùng dự án. Có thể dùng `SUPABASE_SERVICE_ROLE_KEY` khi chưa đặt biến trên. Không gửi khóa này xuống trình duyệt. Ứng dụng dùng nó để đọc bản biên tập và thực hiện các thao tác quản trị sau khi kiểm tra quyền.

Chạy các tệp SQL chưa áp dụng theo thứ tự trong `supabase/migrations`.

1. `202612140001_tv_submissions.sql` tạo hàng đợi kiểm duyệt.
2. `202612140002_tv_groups.sql` tạo nhóm và phiếu chọn.
3. `202612150001_tv_dashboard.sql` tạo bảng chỉnh sửa, cấp quyền cho máy chủ và cho khách xem bài của chính mình.

Nếu thiếu bảng biên tập, các trang công khai dùng bản đã tải gần nhất hoặc nội dung đi kèm dự án. Mục biên tập sẽ báo lỗi. Bản chỉnh sửa có thể mất đến 15 giây để cập nhật giữa các tiến trình máy chủ. Tải lại trang để xem dữ liệu mới.

## Tài khoản và phân quyền

Đăng ký và xác nhận email cho tài khoản chủ. Sao chép UID từ Supabase Auth vào `ADMIN_USER_ID` trên máy chủ rồi khởi động lại ứng dụng. Khi biến này để trống, ứng dụng so khớp địa chỉ đã xác nhận với `ADMIN_EMAIL`. Không có mật khẩu quản trị dùng chung.

Chỉ chủ tài khoản quản trị gốc mới có thể cấp hoặc thu hồi quyền quản trị tại **Quản trị → Tài khoản**. Quyền được lưu trong `app_metadata.tv_admin`. Mỗi lần gọi API quản trị đều xác minh lại người dùng và quyền. Khóa đăng nhập đặt hạn 10 năm và có thể mở lại. Không thể tự khóa hoặc sửa quyền của chủ qua màn hình này.

## Luồng đăng nhập

- Email và mật khẩu đi qua `/api/account`. Với Google, ứng dụng chạy trực tiếp OAuth 2.0 + OIDC + PKCE bằng `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET` trên máy chủ Next.js (không cần bật Google provider trên Supabase). Trong Google Cloud Console, thêm `<origin>/auth/google/callback` (ví dụ `http://localhost:3000/auth/google/callback`) vào **Authorized redirect URIs**.
- Sau khi xác thực `id_token` từ Google JWKS, máy chủ dùng `SUPABASE_SECRET_KEY` (hoặc `SUPABASE_SERVICE_ROLE_KEY`) tạo phiên Supabase qua `generateLink` + `verifyOtp` và đưa khách về trang nội bộ đã yêu cầu. Đăng nhập trực tiếp đưa khách đến `/vi/dashboard` và quản trị viên đến `/vi/admin`. Có thể thay `vi` bằng `en` hoặc `zh`. Giao diện quản trị dùng tiếng Việt và có thể biên tập nội dung cả ba ngôn ngữ.
- `src/proxy.ts` cùng `src/utils/supabase/middleware.ts` làm mới phiên qua cookie HttpOnly. Trang riêng xác minh người dùng bằng client máy chủ. Những API tự xử lý phiên dùng `database()` hoặc `signedIn()`. Client trình duyệt chỉ dùng cho dữ liệu công khai.
- Dashboard khách hiển thị hành trình, địa điểm đã lưu, điểm thử thách và 100 bài gửi gần nhất. Row Level Security giới hạn bài gửi theo tác giả. Quản trị viên có thể cập nhật hồ sơ, địa điểm, câu hỏi, thẻ, điều khoản, bài gửi, hạn nhóm và phiếu chọn.

## Kiểm tra

Chạy `npm run typecheck`, `npm run lint`, `npm test` và `npm run build`. Bài thử `node scripts/database-smoke.cjs` dùng PostgreSQL cục bộ qua PGlite. Đặt `TV_URL` trỏ tới máy chủ thử nghiệm rồi chạy `node scripts/desk-smoke.cjs` để kiểm tra kéo thả, hai dashboard, lưu và đăng xuất bằng tài khoản giả lập.

Trước khi triển khai, kiểm tra riêng đăng nhập email và Google với hai tài khoản thử trên Supabase, tải lại trang riêng, xác nhận khách bị chuyển khỏi trang quản trị và kiểm tra việc lưu, khôi phục một địa điểm thử nghiệm.
