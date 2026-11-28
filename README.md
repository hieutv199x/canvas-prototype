# Canvas Prototype

Trình chỉnh sửa thiết kế và prototype kiểu Figma, viết bằng React + Vite.

## Chạy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm run build    # bản build tĩnh trong dist/
```

## Cấu trúc

```
src/
  main.jsx               Điểm vào, gắn <App/>
  App.jsx                State tài liệu, lịch sử undo/redo, canvas, pointer & phím tắt
  styles.css             Toàn bộ giao diện (light/dark)
  lib/
    constants.js         Màu, công cụ, hiệu ứng chuyển màn, phím tắt
    model.js             Tạo node, tài liệu mẫu, đọc/lưu localStorage
    geometry.js          Khung cha, bounding box, bám dính, style node, đường nối
  components/
    Icon.jsx             Bộ icon SVG
    Fields.jsx           Ô nhập số và màu
    Layers.jsx           Bảng lớp (cây khung → lớp con)
    Inspector.jsx        Bảng thuộc tính (Thiết kế / Prototype)
    TextEdit.jsx         Sửa chữ trực tiếp trên canvas
    Present.jsx          Trình chiếu prototype với hiệu ứng chuyển màn
    JsonDialog.jsx       Xuất / nhập JSON
```

## Mô hình dữ liệu

Tài liệu là `{ nodes, startId }`. Mỗi node có `type` (`frame`, `rect`, `ellipse`, `text`),
toạ độ tuyệt đối `x, y, w, h`, kiểu dáng và `proto: { target, anim, dur }` nếu có liên kết.
Lớp thuộc khung nào được tính theo tâm của lớp nằm trong khung (`parents()` trong `geometry.js`).

## Phím tắt

V chọn · F khung · R chữ nhật · O elip · T văn bản · H kéo canvas · Space + kéo ·
Ctrl/⌘ + cuộn thu phóng · ⇧1 vừa tất cả · ⇧2 vừa vùng chọn · ⌘Z / ⇧⌘Z ·
⌘D nhân bản · ⌘C / ⌘V · Delete · ] / [ đổi thứ tự · Alt tắt bám dính.
