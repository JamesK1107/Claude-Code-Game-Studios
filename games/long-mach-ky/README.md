# Long Mạch Ký

Game thẻ tướng theo lượt, 2.5D, chạy trên web. TypeScript, Vite, Three.js.

**Sen đọc [docs/SEN.md](docs/SEN.md) trước:** phiếu việc và cách làm.

## Chạy game

Cần Node 22.12 trở lên.

```bash
npm install
```

```bash
npm run dev
```

Mở `http://localhost:5173`. Muốn thử trên điện thoại cùng Wi-Fi, mở địa chỉ "Network" mà lệnh trên in ra, rồi xoay ngang máy.

## Gắn art vào

1. Chép ảnh vào `assets/art/` đúng thư mục và tên, ví dụ `assets/art/heroes/thach_sanh/idle.png`.
2. Nếu `npm run dev` đang chạy, game tự nén ảnh và tải lại. Nếu không, chạy `npm run dev` hoặc `npm run build`.

Không phải sửa code. Có bao nhiêu ảnh thì game dùng bấy nhiêu, phần thiếu vẫn là hình tạm.

- Danh sách tên và kích thước từng ảnh: [docs/ART_REQUESTS.md](docs/ART_REQUESTS.md)
- Quy ước đầy đủ cho Codex: [docs/05_ASSET_CONTRACT.md](docs/05_ASSET_CONTRACT.md)

| Lệnh | Việc |
|---|---|
| `npm run art:check` | Báo ảnh sai tên, sai kích thước, thiếu nền trong suốt |
| Mở `/?art` khi đang `npm run dev` | Xem mọi nhân vật đúng cỡ trong trận, ô nào là ảnh thật, mượn hay hình tạm |
| `npm run art:list` | Cập nhật danh sách và đếm ảnh đã có |

Ảnh nên vẽ trước để thấy khác biệt nhanh nhất: `heroes/thach_sanh/idle`, `bosses/moc_tinh/idle`, ba lớp `battle_bg/phong_chau`, sáu ô `map/phong_chau/terrain`.

## Lệnh khác

| Lệnh | Việc |
|---|---|
| `npm run build` | Kiểm tra rồi tạo bản phát hành trong `dist/` |
| `npm test` | Test luật chơi, dữ liệu, lưu game, đường ống art |
| `npm run test:flow` | Chơi thử tự động trong Chrome |
| `npm run sim` | Máy chơi hết chiến dịch nhiều lần để đo độ khó, kết quả ở `test-results/` |

## Sửa nội dung

Tướng, quái, sự kiện, truyện, giá và tỉ lệ nằm trong `data/*.json`. Sửa xong chạy `npm run data:check`.

| Thư mục | Nội dung |
|---|---|
| `src/core/` | Luật chơi, không dính tới hình ảnh |
| `src/scenes/`, `src/shaders/`, `src/presentation/` | Cảnh 2.5D, hiệu ứng, art, âm thanh |
| `src/ui/` | Các màn hình |
| `tools/` | Đường ống art |

Tình trạng và phần còn thiếu: [docs/STATUS.md](docs/STATUS.md)
