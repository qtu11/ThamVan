# Thám Văn mùa đông

Bản cập nhật áp dụng vào dự án ThamVan hiện tại. Gói ZIP giữ cấu trúc thư mục tương đối. Giữ cấu hình môi trường riêng của dự án. Không cần thay đổi cấu trúc bảng Supabase cho các trường mới của hành trình.

## Dùng thử

- Vào `/vi/journey`. Chọn một trong năm chủ đề, trả lời tối đa mười câu hoặc chọn **Mở bản đồ**. Với chủ đề ẩm thực, câu về dị ứng cần trả lời. Có thể chọn chưa chắc chắn để bỏ quán ăn và cà phê khỏi kế hoạch tự động.
- **History GO** chạy từ 09h đến 14h và **City Night Pass** từ 17h đến 22h. Đây là hai mẫu lịch, chưa bao gồm dịch vụ bán vé.
- Chọn **Bắt đầu** và **Kết thúc** cho cả chuyến trong ngày. Bấm dòng giờ ở một điểm để đặt giờ đến và rời đi. Ví dụ, đặt điểm chơi từ 11h đến 12h, thêm quán ăn và đặt 17h đến 18h. **Đổi điểm** chuyển giờ đặt sang điểm mới. Bấm **Tự động** ở phần chỉnh giờ để thả khung giờ. Xếp lại toàn bộ lịch sẽ tính lại các khung giờ.
- Tìm kiếm chấp nhận tiếng Việt có hoặc không dấu. Thêm điểm thủ công không tốn lượt. Bớt, thay điểm hoặc đổi thứ tự trên lịch đã có dùng chung giới hạn ba lượt sửa hiện hành. Chỉnh giờ riêng và đánh dấu đã ghé không tốn lượt.
- Mây mặc áo dài, đội nón lá theo mặc định. Chạm Mây để tương tác, mở tủ đồ hoặc dùng nút **Tủ đồ** cạnh nhân vật. Thử mũ len, mũ Noel và ba màu khăn.
- Mở `/vi/lens` trên HTTPS hoặc localhost và chạm mở camera. Thử mã `thamvan:HCM-0049` hoặc ảnh QR lư hương có trong mục nhập mã. QR được giải mã trong trình duyệt. Mã lạ không tự mở trang ngoài.
- Đăng nhập bằng tài khoản đã xác nhận email và đồng ý gửi ảnh để dùng AI. Có thể gửi ảnh riêng hoặc bật Live. Khi vật thể chưa xác định được vị trí, thử quay biển tên hay mã QR. Gợi ý vị trí gần người dùng dựa trên GPS chỉ xuất hiện khi đã cấp quyền.

## Cách lập lịch

Câu trả lời tạo thứ tự sở thích, buổi đi, nhịp độ, nhóm đi và số điểm mong muốn. Bộ xếp hạng xét thêm tên địa điểm, món ăn, khoảng cách, các điểm đã lưu và các gợi ý DeepSeek. Lịch tự động loại điểm vượt thời lượng hoặc nằm ngoài giờ tham quan đã biết. Điểm nhập thủ công được giữ cùng cảnh báo để người dùng tự điều chỉnh. Không có dữ liệu giá vé chi tiết để cam kết tổng chi theo ngân sách.

Xem cách tính chặng theo đường đi trong [hướng dẫn bản đồ](map-gps.md). Điểm thiếu tọa độ không có ghim và mặc định cộng 15 phút di chuyển. Nếu nền MapLibre không tải được, trình duyệt thử nền OpenStreetMap trước khi chuyển sang sơ đồ tọa độ có nút thử lại. Xem [hướng dẫn bản đồ và định vị](map-gps.md).

Giờ tham khảo cho chín điểm được lưu cùng đường dẫn nguồn trong `src/lib/hours.ts`. Cần kiểm tra lại khi đi vào ngày lễ, cuối tuần hoặc khi có điều chỉnh riêng. Với điểm chưa có dữ liệu, giao diện ghi rõ giờ đóng cửa chưa xác minh.

## Dữ liệu và kết nối

Khách lưu hồ sơ trên thiết bị. Tài khoản đăng nhập lưu vào `user_metadata.thamvan` qua Supabase Auth. Các lần ghi trong một tab được xếp hàng để giảm ghi đè khi chỉnh nhanh. Hồ sơ cũ nhận giá trị mặc định. Cấu hình Supabase dùng `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Đặt `DEEPSEEK_API_KEY` trên máy chủ để dùng DeepSeek trực tiếp hoặc cấu hình `THEHIVE_API_KEY`, `VISION_MODEL` và `ITINERARY_MODEL` để dùng DeepSeek qua TheHive. Tham khảo [DeepSeek Vision](https://api-docs.deepseek.com/guides/vision/) và [Hive Chat Completions](https://docs.thehive.ai/docs/chat-completions-openai-compatible-llms). Hệ thống kiểm tra mã địa điểm trong danh mục trước khi ghép địa chỉ, lịch sử và nguồn. Phần mô tả do AI viết vẫn có thể sai.

Live gửi ảnh JPEG đã thu nhỏ khi cảnh thay đổi và ổn định, cách nhau ít nhất 6 giây, tối đa 10 ảnh trong 90 giây. Chỉ gửi mã các địa điểm gần nếu đã có vị trí. Khi dừng Live, camera tiếp tục quét QR trên máy. Tắt camera hoặc rời trang sẽ ngừng thu hình. Máy chủ giới hạn 3 lượt Lens và 12 lượt gợi ý trong mỗi cửa sổ 24 giờ trên mỗi tiến trình. Giới hạn này có thể đặt lại khi tiến trình khởi động lại và chưa dùng chung giữa các máy chủ.

## Kiểm tra

Chạy `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, sau đó `npm run start -- -p 3250 -H 127.0.0.1`. Trong cửa sổ PowerShell khác của dự án, chạy các lệnh sau.

```powershell
$env:TV_URL = 'http://127.0.0.1:3250'
node scripts/smoke.cjs
node scripts/mascot-smoke.cjs
node scripts/winter-smoke.cjs
```

Bài kiểm tra tự động dùng Chromium, camera mô phỏng, mã QR thật và phản hồi dựng sẵn cho Supabase cùng nhà cung cấp AI. Trước khi phát hành, cần kiểm tra trên điện thoại thật qua HTTPS, lưu và đọc lại tài khoản thử nghiệm ở phiên mới, kiểm tra nền bản đồ và dùng một ảnh công trình có biển tên cùng một vật thể không có dấu hiệu vị trí để đối chiếu kết quả từ API thật.
