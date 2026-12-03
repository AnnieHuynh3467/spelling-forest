# Spelling Forest 🌸

Game luyện **IELTS Listening Part 1**: nghe đánh vần tên riêng, chữ cái, số điện thoại, ngày giờ, postcode… trong một khu rừng 3D có chú mèo Mochi đi cùng.

**Chơi ngay:** https://anniehuynh3467.github.io/spelling-forest/

## Có gì trong game
- 6 khu luyện tập: Letter Grove, Name Garden, Number River, Code Courtyard, Form Clearing, Trap Thicket
- Chế độ Luyện tập (nghe lại thoải mái) và Thi thử (nghe 1 lần, có giờ)
- Chấm từng ký tự, phân loại lỗi và giải thích bằng tiếng Việt, kèm 3 câu luyện riêng cho từng lỗi
- Ôn lại câu sai sau 1, 3 rồi 7 lượt. Theo dõi các cặp chữ hay nhầm
- Thẻ bách khoa cho 13 loài cây/hoa: bấm vào từng từ để xem nghĩa, IPA, nghe đọc và lưu vào Sổ từ
- Nhạc nền piano (nhạc gốc), có thể chọn file nhạc của riêng bạn

Tiến độ của mỗi người được lưu trên trình duyệt của chính người đó. Không cần đăng nhập, không có máy chủ.

## Cấu trúc
```
src/
  shell.html   giao diện, CSS, khung trang
  engine.js    sinh câu hỏi, chấm điểm, phân loại lỗi, giải thích, ôn tập
  data.js      6 khu, thẻ bách khoa, từ điển
  world.js     khu rừng 3D (Three.js r128)
  music.js     nhạc nền
  app.js       giao diện luyện tập, tiến độ, cài đặt
tests/engine.test.js   tự kiểm tra: đáp án phải khớp với lời đọc
build.py               ghép src/ thành dist/index.html
```

## Phát triển
```bash
node tests/engine.test.js 200   # kiểm tra 200 câu mỗi module
python3 build.py                # tạo dist/index.html, mở bằng trình duyệt để thử
```
Mỗi lần đẩy code lên nhánh `main`, GitHub Actions sẽ chạy test, build rồi deploy lên GitHub Pages. Nếu test lỗi thì không deploy.

## Thêm một kỹ năng mới
1. Trong `src/engine.js`: viết hàm `genXxx(level, focus)` trả về item `{module, kind, label, instruction, script, answer, meta}`, rồi thêm vào `MODULES`.
2. Trong `src/data.js`: thêm một khu vào `ZONES` (id, tên, màu, `module`).
3. Trong `src/world.js`: thêm vị trí trạm vào `STATION` và dựng cảnh cho khu đó.
4. Chạy test, build, rồi đẩy lên `main`.
