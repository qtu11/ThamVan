# Mây, bạn đồng hành của Thám Văn

Bộ gốc phối nón lá với áo dài xanh ngọc, viền thêu vàng, hình cổng ba vòm và sóng nước. Khi bay, Mây để lại một vệt mây cùng nét lượn như đường thêu trên áo. Nhân vật được dựng bằng SVG từ các lớp riêng, lấy tỷ lệ, màu sắc và dáng điệu từ bộ ảnh tham chiếu. Tên mặc định là Mây. Tên người dùng đặt vẫn được giữ nguyên.

## Dùng thử

1. Mở `/vi/welcome` và chạm Mây để chào. Bước 6 có tủ đồ. Nếu đã vào ứng dụng, mở **Cá nhân → Tủ đồ và chuyển động**.
2. Chọn áo, màu vải, tóc, da và má. Chọn kiểu tóc sẽ tháo nón để thấy tóc. Có thể đội nón lại trong **Phụ kiện** và phối cùng một món đeo và một món cầm tay.
3. Dùng hai mũi tên để thử 11 dáng. **Phối ngẫu nhiên** chỉ đổi ngoại hình. **Bộ gốc** trả lại trang phục ban đầu và giữ nguyên tên, hành trình, chế độ bay.
4. Trong hộp tủ đồ, bấm **Lưu thay đổi** để áp dụng. **Hủy**, phím Escape hoặc bấm ra ngoài sẽ bỏ bản thử. Trong bước làm quen, lựa chọn cập nhật ngay như những thông tin khác của hồ sơ.
5. Mở **Khám phá**, cuộn nhanh xuống rồi ngược lên. Mây rời banner, thu nhỏ khi lướt nhanh và trở về kích thước đã chọn khi dừng. Kéo Mây sang mép mong muốn. Vị trí kéo chỉ giữ trên trang hiện tại.
6. Chạm Mây để hỏi địa điểm, mở tủ đồ, bay một vòng, đổi bên, thả tim hoặc tạm dừng. Dùng Tab và Enter để mở bằng bàn phím. Khi ẩn, mở lại từ **Cá nhân**.

## Chuyển động

| Chế độ | Hành vi |
| --- | --- |
| Tung tăng | Đổi tư thế, tự di chuyển dọc mép, bay theo thao tác cuộn |
| Nhẹ nhàng | Giảm biên độ, hạn chế đổi chỗ và giãn thời gian giữa các cử chỉ |
| Đứng yên | Dừng hoạt ảnh, giữ nút và phản hồi tĩnh |
| Ẩn khi lướt | Giữ minh họa trong các trang và bỏ nhân vật nổi |

Thiết lập giảm chuyển động của hệ điều hành có ưu tiên cao hơn các hiệu ứng. Kích thước nhỏ, vừa và lớn áp dụng khi Mây bay bên mép màn hình. Phim mở đầu, trang xác thực và tủ đồ có bố cục riêng.

## Tích hợp và kiểm thử

Gói cập nhật chứa các tệp đã thay đổi, giữ cấu trúc của dự án. Sao lưu các chỉnh sửa riêng trước khi ghép vào thư mục ThamVan. Không cần thêm thư viện hoặc bảng dữ liệu. Giao diện khách dùng khóa hiện có `tv:guest:2`. Tài khoản dùng cùng lược đồ hồ sơ trong `/api/account`. Các trường mới có giá trị mặc định để đọc được hồ sơ cũ.

- `src/components/MascotArt.tsx` dựng trang phục, mắt, tay chân và đạo cụ theo cùng một hệ tọa độ.
- `src/components/Flight.tsx` điều phối cuộn, kéo, thao tác trên bàn phím và phản ứng khi tiến độ thay đổi. `src/lib/flight.ts` tính giới hạn di chuyển và độ thu nhỏ.
- `src/components/Wardrobe.tsx` dùng chung cho bước làm quen và hộp chỉnh sửa. `src/lib/wardrobe.ts` giữ thứ tự các tùy chọn đã lưu.
- Chạy `npm run lint`, `npm run typecheck`, `npm test` và `npm run build`. Mở ứng dụng bằng `npm start`. Trong cửa sổ khác, dùng `node scripts/mascot-smoke.cjs` để kiểm tra trên Chromium. Đặt biến môi trường `TV_URL` nếu máy chủ dùng cổng khác 3000.

## Tài liệu kỹ thuật tham khảo

- [W3C về tùy chọn tắt chuyển động khi tương tác](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions)
- [MDN về đồng bộ hoạt ảnh với khung hình](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
- [MDN về cử chỉ cảm ứng](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action)
- [web.dev về hiệu năng chuyển động trên trình duyệt](https://web.dev/articles/animations-guide)
