# Trang Web Mừng Giáng Sinh 3D (HTML / CSS / JS / Three.js)

Trang web tĩnh mừng Giáng Sinh đậm chất lễ hội (tông đỏ nhung – xanh thông – vàng kim), tối ưu cho cả **Mobile** và **Laptop**, sẵn sàng deploy trực tiếp lên **Vercel** (không cần bước build).

## Các tiểu tiết & tính năng 3D
- **Cây thông Noel 3D 7 tầng** phủ tuyết, váy cây đỏ viền trắng vàng, dây ruy băng rủ, xoáy ánh sáng vàng kim, quả châu kim loại, kẹo gậy, nơ đỏ, chuông vàng, 104 bóng đèn nhấp nháy và ngôi sao 5 cánh xoay trên đỉnh.
- **Đoàn tàu hỏa Giáng Sinh 3D** 3 toa chạy tròn quanh chân cây thông trên đường ray gỗ (đầu máy hơi nước nhả khói + đèn pha, toa chở quà & kẹo gậy, toa chở cây thông mini).
- **Ông Già Noel & 3 chú tuần lộc** (dẫn đầu là **Rudolph mũi đỏ phát sáng**) bay quanh cây thông để lại vệt bụi sao vàng trên nền trăng rằm và sao băng.
- **Quảng trường Noel sống động**: Cặp đôi trò chuyện cầm cacao nóng bốc khói + đèn lồng, cặp đôi chắp tay ước nguyện, 2 em nhỏ rượt đuổi cùng chú cún nhỏ quàng khăn đỏ, bé chơi cùng Người Tuyết, nhóm bạn & ghế gỗ phủ tuyết, 2 nhà gỗ sáng đèn nhả khói ống khói và dây đèn chợ Noel châu Âu.
- **7 nút tương tác gọn đẹp**: Đổi tông đèn (`Noel ấm` / `Vàng hoàng gia` / `Đêm băng tuyết`), gọi `Ông Già Noel`, `Tuyết nhẹ / Tuyết dày`, `Điều ước`, `Pháo hoa 3D`, `Mở quà bí mật`, và đổi góc máy (`Toàn cảnh` / `Theo tuần lộc` / `Cận cảnh`).
- **Trình phát nhạc tích hợp**: Mặc định phát **"chờ chút..." (CONGB)** kèm đổi phiên bản *ft. buitruonglinh*, *Visualizer*, **Hộp nhạc Giáng Sinh offline** và chọn file **MP3** từ máy.

## Deploy nhanh lên Vercel
- Chỉ cần đẩy thư mục này lên GitHub rồi **Import Project** trên Vercel (Framework Preset: `Other`, Build Command để trống, Output Directory: `.`), hoặc chạy `npx vercel` trong thư mục dự án.
- Chạy thử trên máy: `python -m http.server 8080` rồi mở `http://localhost:8080`.
