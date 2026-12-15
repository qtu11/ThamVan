# Thám Văn · SaiGonPass

Ứng dụng khám phá Sài Gòn bằng Next.js App Router, TypeScript và Supabase. Có ba ngôn ngữ giao diện là tiếng Việt, tiếng Anh và tiếng Trung. Tên tiếng Anh được viết là **SaiGonPass**.

## Chạy ứng dụng

Dùng Node.js 24 LTS và npm. Chạy trong thư mục có package.json.

```powershell
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1 --port 3100
```

- Mở http://127.0.0.1:3100/ để xem lần đầu. Người đã làm quen sẽ vào thẳng khám phá.
- Mở http://127.0.0.1:3100/vi/welcome để đổi hồ sơ hoặc bấm nút mũi tên vòng để xem phim.
- Mở http://127.0.0.1:3100/en/explore cho SaiGonPass và http://127.0.0.1:3100/zh/explore cho tiếng Trung.
- Muốn mở trên điện thoại thật cần máy chủ mà điện thoại truy cập được. Camera và GPS cần HTTPS hoặc localhost trên chính thiết bị.
- Chế độ khách hoạt động khi chưa đặt biến Supabase. Ưu tiên của khách nằm trong localStorage của trình duyệt.

Bản dựng dùng `npm run build` và `npm run start -- --port 3101`. Các tài nguyên cho phim, linh vật và địa cầu đã được đóng gói. Không cần công cụ dựng phim để chạy ứng dụng.

## Kết nối

Tạo .env.local trên máy chủ. Giữ nguyên khóa riêng trong môi trường máy chủ. Bản giao không chứa thông tin tài khoản hay khóa.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
THEHIVE_API_KEY=
VISION_MODEL=deepseek-ai/deepseek-v4.1-flash-1017
ITINERARY_MODEL=
```

1. Bật đăng nhập email và mật khẩu trên Supabase Auth. Đặt URL gốc và cho phép chuyển hướng đến /api/auth/callback trên đúng miền. Hồ sơ người dùng nằm ở user_metadata.thamvan và được sao vào public.tv_profiles để truy vấn, đếm và kiểm duyệt. Không dùng metadata này làm bằng chứng thanh toán hay quyền quản trị.
2. Áp dụng các migration trong supabase/migrations theo thứ tự tên tệp vào môi trường thử nghiệm trước. Bảng tv_submissions nhận đóng góp với trạng thái pending. Phòng dùng tv_rooms, tv_votes và RPC tv_group. Người tham gia dùng mã mời riêng, tối đa 5 tài khoản trong 7 ngày. Tài khoản thành viên có thể bình chọn, rời phòng và lấy danh sách phiếu. Màn hình cập nhật định kỳ 6,5 giây. Bản chuyền máy không cần tài khoản. Bảng tv_profiles lưu hồ sơ và câu trả lời khảo sát; thành viên chỉ đọc được dòng của mình, máy chủ ghi bằng khóa dịch vụ.
3. Đặt khóa TheHive nếu dùng AI. API yêu cầu phiên đã xác nhận email. Thông tin gợi ý chỉ gồm tùy chọn hành trình, câu hỏi và danh sách ứng viên. Nhận diện chỉ gửi ảnh sau khi đồng ý. Máy chủ lọc đầu ra theo mã trong danh bạ hoặc mã hiện vật mẫu. Khi dịch vụ lỗi, người dùng vẫn có tìm kiếm và lập tuyến tại máy.
4. Tài khoản thật, gửi email, API AI có tính phí và dịch vụ bên ngoài phải được kiểm thử riêng trước vận hành. Chưa kích hoạt thanh toán. Giá theo bảng tổng kết đề án là 0, 7,99 và 24,99 USD/tháng. Dấu Ấn trong bản thử không có giá trị quy đổi. Hạn mức AI hiện tính theo tiến trình máy chủ. Cần bộ đếm bền vững và sổ quyền lợi ở máy chủ trước khi thu tiền.

### Đăng nhập Google

Ứng dụng xác thực Google trực tiếp qua OAuth 2.0 + OIDC + PKCE trên máy chủ Next.js, không cần bật nhà cung cấp Google trên Supabase. Đặt `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (và `SUPABASE_SECRET_KEY` hoặc `SUPABASE_SERVICE_ROLE_KEY`) trong `.env.local` hoặc môi trường máy chủ. Trong Google Cloud Console, thêm `http://localhost:3000/auth/google/callback` (và `https://<domain>/auth/google/callback` khi triển khai) vào **Authorized redirect URIs** của OAuth Client.

Máy chủ kiểm tra chữ ký `id_token` bằng Google JWKS, tạo/đồng bộ phiên Supabase qua Admin `generateLink` + `verifyOtp` và lưu phiên vào cookie HttpOnly. Khi chưa cấu hình biến Google hoặc đặt `AUTH_GOOGLE_ENABLED=false`, trang đăng nhập vẫn hỗ trợ email.

## Dữ liệu và cách hoạt động

- Danh bạ có 1.500 hồ sơ, 543 có ảnh, 314 được đối chiếu tên và vị trí trực tuyến, 298 ảnh ghim SHA-256. Các nhóm trên có giao nhau. Số bản ghi có tọa độ trong phạm vi hiển thị là 1.024. Cần xác nhận giờ mở cửa và quyền sử dụng từng ảnh trước khi phát hành. Ảnh nền minh họa dành cho giao diện. Trang chi tiết dùng ảnh từ danh bạ.
- Cách tính thời gian dùng quãng đường thẳng với hệ số ước tính, tốc độ và thời gian chờ theo phương tiện. Cần kiểm tra giao thông, giá và điểm đến thực tế. Liên kết TNGo và Xanh SM là liên kết tra cứu, chưa nhận dữ liệu xe trống hay đặt xe.
- Quét QR thử bằng public/images/journey/incense-qr.png hoặc mã tham chiếu thamvan:HCM-0049. Không tự mở URL từ QR. Mẫu lư hương lấy từ đề án, chờ thẩm định. Chưa có dữ liệu đủ để xác định nguồn gốc, thời đại hoặc đánh giá độ chính xác của AI ngoài thực địa.
- Mở đầu dùng 240 khung WebP từ video introThamVan.mp4, gồm bản 1280 × 720 và 800 × 450. Cuộn xuống để tiến, cuộn ngược để lùi, hoặc bỏ qua. Khi vào trang chủ, sessionStorage ghi nhận lần mở đầu tiên trong tab. Tải lại cùng tab sẽ vào phần làm quen hoặc khám phá. Đường dẫn trực tiếp đến tính năng và chế độ giảm chuyển động bỏ qua phần mở đầu. Ba ảnh linh vật do chủ dự án cung cấp được kết xuất thành các tư thế tương tác. Màu áo áp dụng cho mọi tư thế, tóc và phụ kiện hiển thị trên tư thế đứng.
- Khảo sát sở thích của linh vật đồng hành nằm ở trang Hành trình: 5 chủ đề × 10 câu trong src/data/discovery, câu trả lời lưu vào hồ sơ (answers), sao vào public.tv_profiles và quy đổi thành sở thích, thời lượng, nhịp độ, ngân sách, nhóm đi. Sau khảo sát, lộ trình được đề xuất trên bản đồ; người dùng xác nhận hoặc trò chuyện để điều chỉnh (RouteChat, dùng AI khi đã đăng nhập và bộ hiểu ý định cục bộ khi chưa). Kịch bản lời thoại gốc ở docs/companion-script.md. Luồng đăng nhập và hai bảng điều khiển được mô tả ở docs/auth-dashboards.md.
- Bản đồ dùng OpenFreeMap, OpenMapTiles, MapLibre GL và dữ liệu © OpenStreetMap contributors. Xem https://www.openstreetmap.org/copyright. Dữ liệu địa cầu dựa trên Natural Earth qua world-atlas, tọa độ quốc gia từ world-countries theo ODbL, cờ từ country-flag-icons. Xem docs/licenses. Đường biên có độ giản lược, không dùng để xác định pháp lý hoặc phân giới.

## Kiểm thử và tạo lại tài nguyên

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd ci --prefix asset/build-tools
npx.cmd playwright install chromium
node scripts/database-smoke.cjs
node scripts/apply-migration.cjs supabase/migrations/202612150002_tv_profiles.sql
node scripts/profile-proof.cjs
node scripts/admin-proof.cjs
node scripts/dashboard-audit.cjs
npm.cmd run test:ui
```

Bộ công cụ dựng tài nguyên đi kèm dành cho Windows x64. Đặt TV_URL để chạy kiểm thử UI với máy chủ khác cổng 3100. database-smoke chạy trong PostgreSQL cục bộ qua PGlite và mô phỏng auth.uid(). profile-proof và admin-proof cần máy chủ đang chạy ở cổng 3000, biến Supabase hợp lệ và gói `pg` tạm thời (`npm install --no-save pg`); hai lệnh này tạo tài khoản thử rồi xóa và kiểm tra dòng SQL thật. Mã tạo hình phim nằm tại scripts/film.cjs, dữ liệu địa cầu và tư thế tại scripts/prepare.cjs, tài nguyên chữ bản đồ tại scripts/map-fonts.cjs. Không chạy lệnh tạo lại nếu chỉ muốn xem bản dựng.
