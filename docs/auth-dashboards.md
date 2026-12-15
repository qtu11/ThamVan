# Luồng đăng nhập, hồ sơ khảo sát và bảng điều khiển

Tài liệu này mô tả đúng những gì mã nguồn đang làm, kèm lệnh kiểm chứng. Không có khóa bí mật nào trong tệp này.

## 1. Bản đồ tuyến

| Tuyến | Việc làm | Ai được gọi |
| --- | --- | --- |
| `POST /api/account` | đăng nhập, đăng ký, Google, lưu hồ sơ, đăng xuất | công khai, riêng `save` cần phiên |
| `GET /api/account` | đọc phiên + hồ sơ + cờ `stored` | có cookie `sb-*` |
| `GET /api/auth/callback` | nhận mã OAuth/email rồi tạo cookie phiên | công khai |
| `GET /api/dashboard` | bài đóng góp của chính người dùng | phiên đã đăng nhập |
| `GET/POST /api/admin` | đọc và sửa toàn bộ dữ liệu quản trị | `isAdmin()` |
| `/vi/dashboard`, `/vi/admin` | giao diện khách và quản trị | proxy chặn nếu chưa đăng nhập |

Tệp chính: `src/app/api/account/route.ts`, `src/app/api/auth/callback/route.ts`, `src/proxy.ts`, `src/lib/supabase.ts`, `src/utils/supabase/server.ts`.

## 2. Đăng nhập email và mật khẩu

```mermaid
sequenceDiagram
  participant Browser
  participant Next as Next.js /api/account
  participant Auth as Supabase Auth
  Browser->>Next: POST {action: login, email, password}
  Next->>Auth: signInWithPassword
  Auth-->>Next: session + refresh token
  Next-->>Browser: Set-Cookie sb-* (HttpOnly, SameSite=Lax)
  Browser->>Next: GET /api/account
  Next->>Auth: getUser()
  Next-->>Browser: {id, email, admin, stored, profile}
```

1. `POST /api/account` kiểm tra `Origin`, `Host`, `Content-Type` và giới hạn 64 KB bằng `safeRequest()`.
2. `database()` tạo client SSR có cookie; `signInWithPassword` ghi cookie phiên qua `setAll` trong `src/utils/supabase/server.ts`.
3. `src/proxy.ts` làm mới phiên cho các trang cần đăng nhập. Các tuyến công khai nằm trong `src/lib/access-policy.ts`: trang chủ, `explore`, `journey`, `lens`, `quest`, `profile`, `passes`, `group`, `welcome`, `privacy`, `terms`, `places/:id`, và các API tương ứng.
4. `GET /api/account` trả `admin` từ `isAdmin()` và `stored` từ bảng hồ sơ (mục 4).
5. Đăng ký chưa xác nhận email trả `confirm: true`; liên kết xác nhận quay về `/api/auth/callback`, nơi gọi `exchangeCodeForSession`.
6. Đăng xuất dùng `signOut({scope:'local'})`, chỉ xóa phiên trên thiết bị hiện tại.

Kiểm chứng thật:

```powershell
node scripts/profile-proof.cjs
```

Kết quả đã chạy:

```text
2. login 200 cookies 1
3. session read 200 true admin false
```

## 3. Đăng nhập Google

Ứng dụng dùng OAuth 2.0 + OIDC + PKCE trực tiếp với Google, không phụ thuộc nhà cung cấp Google trong Supabase.

```mermaid
sequenceDiagram
  participant Browser
  participant App as Next.js
  participant Google
  participant Auth as Supabase Auth
  Browser->>App: POST {action: google}
  App-->>Browser: URL accounts.google.com + cookie tv-google-oauth
  Browser->>Google: consent
  Google-->>App: /api/auth/callback?code&state
  App->>Google: exchange code + PKCE verifier
  Google-->>App: id_token
  App->>App: xác minh JWKS, aud, nonce, exp, email_verified
  App->>Auth: generateLink(magiclink) + verifyOtp
  Auth-->>Browser: Set-Cookie sb-*
  App-->>Browser: 303 về dashboard (admin được đưa sang /admin)
```

- Giao dịch được ký HMAC bằng `GOOGLE_CLIENT_SECRET`, hết hạn sau 15 phút, chứa `state`, `nonce`, `codeVerifier`, `redirectUri`.
- `verifyGoogleIdToken()` kiểm tra chữ ký RS256 bằng JWKS của Google, `aud`, `azp`, `nonce`, `exp`, `iat` và `email_verified`.
- Nếu chưa cấu hình Google, API trả `503 googleDisabled`; giao diện vẫn còn đăng nhập email.

Trạng thái hiện tại của máy này:

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` đã có; `AUTH_GOOGLE_ENABLED` không tắt.
- `POST /api/account {action:'google'}` trả `200`, URL trỏ tới `accounts.google.com/o/oauth2/v2/auth`, `redirect_uri=http://localhost:3000/api/auth/callback`, có `state` và scope `openid email profile`.
- Việc còn lại nằm ngoài mã nguồn: thêm chính xác URI trên vào **Authorized redirect URIs** của OAuth Client trong Google Cloud Console. Chưa thể tự động bấm đồng ý thay người dùng, nên bước đổi mã lấy `id_token` chỉ chứng minh được khi có một tài khoản Google thật thao tác.

## 4. Hồ sơ và câu trả lời khảo sát lưu ở đâu

Có hai nơi, cố ý:

1. `auth.users.user_metadata.thamvan` — nguồn khởi động phiên, do Supabase Auth ghi.
2. `public.tv_profiles` — bản sao có thể truy vấn, đếm và kiểm duyệt.

Luồng lưu:

```mermaid
sequenceDiagram
  participant UI
  participant Account as POST /api/account
  participant Auth as Supabase Auth
  participant DB as Postgres tv_profiles
  UI->>UI: đổi hồ sơ, chờ 300 ms
  UI->>Account: {action:'save', profile}
  Account->>Account: profileSchema.safeParse
  Account->>Auth: updateUser({data:{thamvan}})
  Account->>DB: upsert(id,email,lang,name,country,answers,profile,updated_at)
  Account-->>UI: {ok:true, stored:true}
```

- `profileSchema` giới hạn tên 24 ký tự, mã quốc gia 2 chữ in hoa, tối đa 14 điểm trên tuyến, 50 câu trả lời với mỗi câu tối đa 12 lựa chọn.
- `storeProfile()` và `ensureProfile()` nằm ở `src/lib/profiles.ts`. `ensureProfile()` tạo bù dòng cho tài khoản cũ khi đăng nhập.
- Nếu thiếu khóa dịch vụ hoặc bảng chưa được áp dụng, API vẫn lưu metadata và trả `stored:false`; giao diện không báo thành công giả.
- `tv_profiles` bật RLS. Thành viên chỉ `select` được dòng của mình; `insert/update/delete` chỉ dành cho `service_role`. Khóa ngoại `on delete cascade` xóa hồ sơ khi xóa tài khoản.

Tệp migration: `supabase/migrations/202612150002_tv_profiles.sql`.

Áp dụng lên Supabase đã liên kết:

```powershell
npm install --no-save pg
node scripts/apply-migration.cjs supabase/migrations/202612150002_tv_profiles.sql
```

Đã chạy:

```text
Applied supabase/migrations/202612150002_tv_profiles.sql
Tables: tv_edits, tv_profiles, tv_rooms, tv_submissions, tv_votes
```

Chứng minh một câu trả lời thật sự đi vào SQL:

```powershell
node scripts/profile-proof.cjs
```

```text
4. save 200 {"ok":true,"stored":true}
5. SQL row 1 {"answers":{"f01":["f01-a"],"t01":["t01-b"]},"lang":"vi"}
6. queryable answer keys 2
7. stored flag true
9. account deleted (profile row cascades)
```

Truy vấn kiểm tra:

```sql
select id, email, lang, name, updated_at from public.tv_profiles order by updated_at desc;
select id, answers->'f01' as first_theme from public.tv_profiles;
select count(*) from public.tv_profiles p, jsonb_object_keys(p.answers) k;
```

## 5. Dashboard khách hàng

Trang `src/components/Dashboard.tsx`, gọi `GET /api/dashboard`:

- Hiển thị email, lối tắt hộ chiếu, nhóm, thẻ, đăng xuất và nút Quản trị nếu tài khoản là admin.
- Khối “Chân dung của Mây”: tổng số câu đã trả lời trên 50, thanh tiến độ từng chủ đề, chủ đề sở thích và số giờ mỗi ngày.
- Mở “Xem câu trả lời đã lưu” để đối chiếu từng câu hỏi với lựa chọn đã lưu.
- Nút làm lại khảo sát quay về Hành trình và xóa câu trả lời cũ sau khi xác nhận.
- Danh sách bài đóng góp của chính người dùng, trạng thái chờ duyệt/đã duyệt/từ chối. API chỉ lọc `author = auth.uid()`, không trả bài của người khác.
- Khi bản ghi SQL tồn tại, hiện dòng “Khảo sát đã được lưu vào hồ sơ trên máy chủ”.

## 6. Dashboard quản trị

`src/components/Admin.tsx` + `src/app/api/admin/route.ts`.

Quyền vào cửa:

```text
isAdmin = email đã xác nhận
          AND không bị khóa
          AND (ADMIN_USER_ID/ADMIN_EMAIL trùng tài khoản
               HOẶC app_metadata.tv_admin === true)
```

Các tab:

| Tab | Dữ liệu | Sửa được |
| --- | --- | --- |
| Tổng quan | số tài khoản, hồ sơ khảo sát, địa điểm, bài chờ duyệt, nhóm còn hạn, mục đã biên tập | — |
| Tài khoản | danh sách Auth | tên, cách xưng hô, JSON hồ sơ/lịch trình, khóa đăng nhập, quyền admin (chỉ chủ sở hữu) |
| Hồ sơ khảo sát | `tv_profiles` | cùng biểu mẫu hồ sơ, gồm `answers`; lưu xong ghi lại cả metadata và SQL |
| Địa điểm | danh bạ | toàn bộ trường, tọa độ, ẩn/hiện, ảnh, nguồn, nội dung vi/en/zh |
| Nội dung | `tv_edits` | lời chào, thẻ, câu hỏi thử thách, **toàn bộ 5 chủ đề khảo sát**, chính sách, điều khoản |
| Kiểm duyệt | `tv_submissions` | nội dung, mã địa điểm, loại, trạng thái |
| Nhóm | `tv_rooms`, `tv_votes` | hạn nhóm, phiếu từng thành viên |

Chi tiết an toàn:

- Tab Hồ sơ khảo sát ghép trạng thái Auth thật (`admin`, `suspended`, `confirmed`) trước khi hiển thị, nên sửa JSON không vô tình hạ quyền hay mở khóa tài khoản.
- Chỉ chủ sở hữu (`owner()`) được đổi `app_metadata.tv_admin`; quản trị viên khác không thể tự nâng quyền.
- Tài khoản chủ sở hữu hiện bị khóa sửa trong bảng quản trị để tránh tự khóa mình.
- Mọi thao tác ghi đều kiểm tra `isAdmin()` ở máy chủ, không tin giao diện.

Chứng minh quản trị viên đọc và sửa được hồ sơ người khác:

```powershell
node scripts/admin-proof.cjs
```

```text
2. target saved survey { ok: true, stored: true }
3. admin profile list 200 1 1
4. admin edit 200 {"ok":true}
5. SQL after admin edit {"name":"Đã sửa","answers":{"f01":["f01-c"]}}
6. auth metadata name Đã sửa
7. probe accounts deleted
```

## 7. Kiểm thử đã chạy

| Lệnh | Kết quả |
| --- | --- |
| `npx tsc --noEmit` | không lỗi |
| `npx eslint src tests scripts/*.cjs` | không lỗi |
| `npx vitest run` | 52/52 |
| `node scripts/database-smoke.cjs` | RLS hồ sơ riêng tư, cascade, quyền ghi |
| `node scripts/profile-proof.cjs` | lưu → SQL → đọc lại → xóa cascade |
| `node scripts/admin-proof.cjs` | admin đọc, sửa, đồng bộ hai nơi |
| `node scripts/dashboard-audit.cjs` | đăng nhập thật, dashboard khách, tab hồ sơ, sửa câu trả lời qua biểu mẫu, không lỗi console |
| `node scripts/mobile-audit.cjs` | menu không đè linh vật, không tràn màn hình |
| `node scripts/intro-audit.cjs` | p50 17 ms, p90 17 ms, p99 33 ms, 0 long task |

## 8. Trước khi chạy thật

- Đổi toàn bộ khóa bí mật từng dán trong trò chuyện: Google client secret, khóa Supabase, mật khẩu cơ sở dữ liệu và mật khẩu quản trị.
- `SUPABASE_SERVICE_ROLE_KEY` hiện trả `401` trên project đang dùng; `staff.service()` đã ưu tiên `SUPABASE_SECRET_KEY` nên ứng dụng vẫn chạy, nhưng nên xóa biến sai để tránh nhầm lẫn.
- `SUPABASE_PROJECT_ID` đang là `jpymihiwzoyijdsxcbdm`, không trùng URL `arjmxnbgufbdiltiknyd`. Sửa lại nếu dùng CLI.
- Bật SMTP thật để thư xác nhận đăng ký đến được hộp thư; hiện luồng đăng ký đã đúng nhưng chưa kiểm thử gửi thư thật.
- Thêm redirect URI Google cho từng miền triển khai.
- Sao lưu `auth.users` và `public.tv_profiles`, đặt cảnh báo dung lượng, và rà lại RLS trước khi mở đăng ký công khai.
- Cân nhắc giới hạn tần suất cho `/api/account` và `/api/admin` ở tầng reverse proxy.
