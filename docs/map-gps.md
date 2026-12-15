# Bản đồ và vị trí thiết bị của Thám Văn

Đây là bản cập nhật cho dự án ThamVan hiện có, gồm các tệp của bản mùa đông. Khi áp dụng lên một bản sao dự án, giải nén vào thư mục chứa `package.json`. Giữ cấu hình môi trường của dự án. Chạy `npm ci`, `npm run build` và `npm run start` nếu cần khởi động lại từ đầu. Không cần đổi bảng Supabase.

## Dùng bản đồ

- Trong **Hành trình**, chọn **Mở bản đồ** hoặc lập lịch. Khi chưa có lịch, có thể xem tất cả các điểm có tọa độ. Khi có lịch, số trên ghim là thứ tự dừng. Biểu tượng nhỏ cho biết các điểm khác trong khung nhìn. Lọc theo chủ đề ngay dưới ô tìm kiếm hoặc chọn **Thêm điểm**. Danh sách gợi ý ưu tiên điểm gần tâm bản đồ và có ảnh. Bấm dấu cộng để thêm trực tiếp hoặc mở thẻ và bấm **Thêm vào lịch**. Tìm tên có hoặc không dấu để thêm điểm. Nút **Đổi điểm** giữ lại khung giờ đã đặt khi thay địa điểm.
- Trong **Khám phá**, chọn **Bản đồ**. Tìm tên hoặc dùng bộ lọc khu vực, chủ đề, ảnh. Bấm ghim để xem thẻ. Nếu có số cộng, chọn một điểm trong nhóm. Bấm ảnh hoặc tên để xem chi tiết, dùng hai mũi tên để chuyển thẻ.
- Bấm **Định vị tôi** và cấp quyền cho trình duyệt. Chấm xanh chỉ vị trí thiết bị, vòng tròn biểu thị sai số theo mét do trình duyệt cung cấp. Kéo bản đồ để xem nơi khác. Bấm **Về vị trí** để tiếp tục bám theo vị trí, hoặc dấu × cạnh nút định vị để tắt.
- Dùng hai ngón tay hoặc các nút cộng và trừ để đổi tỷ lệ. Khi bản đồ có tiêu điểm, dùng các phím mũi tên để di chuyển. **Esc** đóng danh sách nhóm hoặc thoát toàn màn hình.
- Tuyến xanh đi theo đường giữa các điểm dừng liên tiếp có tọa độ. Lịch đi bộ và taxi dùng số liệu OSRM khi có. Các chặng có dấu ≈ dùng ước tính, bao gồm chặng từ mốc xuất phát tới điểm đầu tiên. Xe máy và công cộng xem trước đường ô tô, không có thông tin giao thông trực tiếp. Khoảng cách trên thẻ là đường thẳng. **Chỉ đường** mở Google Maps với điểm đến để tra đường thực tế.

- **Đặt xe** mở thẻ chuyển sang Grab. Sao chép tên và địa chỉ, mở Grab, dán địa chỉ, kiểm tra điểm đón và giá rồi xác nhận trong Grab. Trên thiết bị chưa cài ứng dụng, liên kết có thể mở trang tải. Không có thao tác đặt xe tự động.
- Bấm nút thông tin ở góc dưới bên phải để xem nguồn dữ liệu.
- Thêm thủ công tối đa 14 điểm, không trừ lượt điều chỉnh. Thay, bỏ, sắp xếp lại hoặc tạo lại lịch vẫn áp dụng giới hạn cũ.

## Dữ liệu và quyền riêng tư

Trình duyệt cần HTTPS hoặc localhost cùng quyền truy cập vị trí. Ứng dụng yêu cầu độ chính xác cao qua `watchPosition`, không dùng lại bản ghi đã lưu. Trình duyệt quyết định nguồn định vị. Nếu mất tín hiệu tạm thời, ứng dụng chờ 2 giây để nhận bản cập nhật. Khi quyền bị từ chối, ứng dụng ngừng theo dõi ngay.

Ứng dụng tạm dừng theo dõi khi ẩn tab, ngừng khi rời các màn hình sử dụng vị trí, khi đăng xuất hoặc tắt định vị. Bản đồ không lưu vị trí thiết bị vào hồ sơ Supabase. Khi tải nền, máy chủ bản đồ nhận yêu cầu cho các ô của vùng đang xem. API /api/route chỉ nhận mã các điểm trong danh mục và chế độ đi lại. Máy chủ gửi tọa độ các điểm dừng cho routing.openstreetmap.de, không gửi vị trí thiết bị. Không có dữ liệu ở một điểm thì tuyến bị ngắt tại đó. Khi lỗi, dùng Thử lại hoặc Chỉ đường. Máy chủ dùng bộ nhớ đệm 30 phút, giới hạn một yêu cầu mỗi 1,1 giây mỗi tiến trình. Cần máy chủ định tuyến riêng hoặc bộ giới hạn chung khi mở rộng nhiều tiến trình. Nút chỉ đường chỉ truyền điểm đến. Bến Thành là mốc lập lịch mặc định khi chưa có vị trí phù hợp.

Tại lần kiểm tra, danh mục `/api/places` có 1.500 địa điểm. Có 1.024 điểm đủ tọa độ, 133 trong số đó có ảnh. Có thể tìm điểm thiếu tọa độ trong Khám phá và xem thẻ qua danh sách. Các điểm này không có ghim. Điểm thiếu ảnh dùng biểu tượng chủ đề. Giờ tham khảo chỉ xuất hiện khi có dữ liệu trong `src/lib/hours.ts`.

## Nền đường và kiểm thử

Mặc định MapLibre tải dữ liệu vectơ từ OpenFreeMap. Nếu nguồn trực tiếp lỗi tại TP.HCM, ứng dụng thử API ô bản đồ trên máy chủ. Trường hợp WebGL không khả dụng hoặc nguồn chính không tải được, trình duyệt thử các ô OpenStreetMap trong khung nhìn. Nếu cả hai nguồn đều lỗi, các ghim vẫn định vị theo tọa độ và có nút thử lại. Cần kết nối mạng để xem các lớp đường. Nếu dùng `NEXT_PUBLIC_MAP_STYLE_URL` tùy chỉnh, kiểm tra cả các tên miền chứa dữ liệu, phông chữ và biểu tượng trong chính sách kết nối của dự án.

- Chạy `npm run typecheck`, `npm run lint` và `npm test`.
- Khi ứng dụng đang chạy, đặt `TV_URL` theo địa chỉ máy chủ và chạy `node scripts/map-smoke.cjs`. Mặc định bài thử dùng `http://127.0.0.1:3260`. Cần Chromium của Playwright. Bài thử dùng danh mục của ứng dụng, tọa độ giả lập và các ô thử tạm trong trình duyệt. Bỏ cấu hình nền tùy chỉnh khi chạy bài thử mặc định.
- Trên điện thoại thật, mở trang qua HTTPS, bật định vị chính xác, kiểm tra chấm xanh ở hai vị trí và so sánh tên đường. Thử tắt quyền, bật lại, chuyển tab, xem ghim và mở chỉ đường. Không dùng đường dẫn localhost của máy tính trên điện thoại.

Kiểm tra luồng gợi ý, thêm, đặt xe và tải lại tuyến bằng `node scripts/route-smoke.cjs`.

Tham khảo [OSRM](https://project-osrm.org/docs/v26.6.1/http.html), [FOSSGIS](https://routing.openstreetmap.de/about.html), [Grab](https://www.grab.com/vn/transport/car/) và [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/watchPosition), [OpenFreeMap](https://openfreemap.org/quick_start/) và [chính sách sử dụng ô OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/).
