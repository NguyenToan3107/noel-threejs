# Trang Web Mừng Giáng Sinh 3D (HTML / CSS / JS / Three.js)

Trang web tĩnh mừng Giáng Sinh 3D đậm chất lễ hội (tông đỏ nhung – xanh thông – vàng kim), tối ưu mượt mà cho cả **Mobile** và **Laptop**, có sẵn nhạc nền mặc định `music.mp3` để deploy trực tiếp lên **Vercel**.

## Âm nhạc mặc định & cách thay bài hát
- Dự án đã tích hợp sẵn file **`music.mp3`** (*"Jingle Bells"* — hòa tấu Giáng Sinh sôi động kèm chuông tuần lộc của Kevin MacLeod) phát trực tiếp từ server, chạy mượt tức thì trên cả iPhone, Android và Laptop mà không lo bị chặn YouTube.
- **Tự động phát**: Trang sẽ tự thử phát nhạc ngay khi tải, và nếu trình duyệt chặn autoplay trước khi tương tác thì nhạc sẽ bật tức thì ở chạm đầu tiên (nút *Thắp sáng đêm Noel* hoặc chạm bất kỳ đâu trên màn hình).
- **Cách đổi bài mặc định thành bài của bạn**: Chỉ cần ghi đè file `music.mp3` trong thư mục dự án bằng file `.mp3` bạn muốn (và sửa tên hiển thị ở mục đầu tiên của `PLAYLIST` trong `main.js` nếu cần), rồi `git add .` → `git commit` → `git push`.
- Ngoài ra vẫn có nút **Đổi bản** (chuyển sang YouTube *"chờ chút..."* hoặc *Hòa âm Giáng Sinh offline*) và nút **MP3** để mở file nhạc từ máy.

## Bản quyền nhạc nền mặc định (CC-BY 4.0)
- *"Jingle Bells"* by Kevin MacLeod (incompetech.com)  
  Licensed under Creative Commons: By Attribution 4.0 License  
  https://creativecommons.org/licenses/by/4.0/
