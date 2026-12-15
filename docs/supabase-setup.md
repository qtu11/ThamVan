# Cấu hình Supabase của Thám Văn

Dự án đã cài @supabase/supabase-js 2.118.0 và @supabase/ssr 0.12.7. Hai biến NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY được đặt trong .env.local theo thông tin đã cung cấp. Next.js ưu tiên tệp này so với .env. Tệp môi trường được bỏ qua khi quản lý mã nguồn và không có trong gói cập nhật.

Ứng dụng dùng src/proxy.ts theo Next.js 16. Helper src/utils/supabase/middleware.ts cung cấp client và hàm lấy response mới nhất. Proxy gọi auth.getUser() hoặc auth.getClaims() trước khi trả response để làm mới và kiểm tra phiên, giữ cookie và header khi chuyển hướng. Chỉ khởi tạo client sẽ chưa làm mới phiên.

Server Component dùng await createClient() từ @/utils/supabase/server. Có thể truyền cookieStore nếu đã gọi await cookies(). Các Route Handler dùng database() từ @/lib/supabase để ghi cookie và phát hiện lỗi ghi. Các truy vấn vẫn phải tuân theo RLS của Supabase.

Đăng nhập, Google OAuth, lưu hồ sơ và đăng xuất dùng các API hiện có với cookie HttpOnly. Helper @/utils/supabase/client dành cho truy vấn dữ liệu công khai trong trình duyệt, không lưu phiên đăng nhập. Các thao tác cần tài khoản dùng API hoặc server helper để nhận phiên HttpOnly.

Trang todos trong hướng dẫn là ví dụ. Không thay trang chủ Thám Văn hoặc tạo bảng todos. Không chạy migration và không thay thiết lập Google trên Supabase trong lần cập nhật này. Không cài bộ Agent Skills tùy chọn vì không cần cho cấu hình ứng dụng.

Kiểm tra bằng npm run typecheck, npm run lint, npm test và npm run build. Lần kiểm tra lại ngày 15/12/2026, /auth/v1/settings trả HTTP 200. Xác thực email đang bật, Google đang tắt. Các bài thử phiên dùng SDK thực và giả lập HTTP, không xác nhận một tài khoản thật.

Tham khảo https://supabase.com/docs/guides/auth/server-side/creating-a-client và hướng dẫn Next.js đi kèm node_modules/next/dist/docs/.
