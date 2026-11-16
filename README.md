# iKova Portal

Webapp giới thiệu năng lực iKova: trang chủ 4 portal đối xứng quanh logo + 4 trang chuyên ngành. React 18 + TypeScript + Vite, router `react-router-dom`, chuyển cảnh bằng `motion`.

## Chạy
```
npm i
npm run dev       # http://127.0.0.1:37950
npm run build     # ra dist/
```
URL: `/` · `/auto-marketing` · `/web-app` · `/print` · `/design-build` (reload và Back/Forward đúng trang). Escape đóng trang (modal đóng trước).

## Cấu trúc
- `src/styles/tokens.css` — màu, font, nhịp chuyển động. `base.css`, `shell.css` — vật liệu chung, trang chủ, overlay, modal.
- `src/lib/geometry.ts` — hình học 4 portal từ MỘT hệ quy chiếu (viewport): đường chia, clip-path vùng click, nhãn, vị trí video. `portals.ts` — meta 4 portal.
- `src/lib/assets.ts` — asset manifest (mọi đường dẫn ảnh/video). `motionStore.ts` — tạm dừng chuyển động + ngăn xếp modal.
- `src/components/` — Home, PortalVideo (tự dừng khi ẩn/ngoài màn hình/tạm dừng/reduced-motion), PageFrame, Modal, Contours (đường đồng mức SVG).
- `src/pages/*` + `src/content/*` — mỗi chuyên ngành một layout, một file nội dung riêng.

## Thay video / hình / nội dung
- Video portal: ghi đè `public/assets/video/portal-{marketing,webapp,print,design}.mp4` (loop, không tiếng, ~8 s, 1280×720; hiện được ghép bằng ffmpeg từ ảnh tĩnh, xem `_w-agent/vid.py`). Nền đen được trộn `screen` nên không cần alpha.
- Ảnh: ghi đè file trong `public/assets/img/` giữ nguyên tên, hoặc sửa `src/lib/assets.ts`. Prompt đã dùng để tạo ảnh: `_w-agent/ASSETS-PROMPTS.md`. `logo-ikova.png` là logo gốc (alpha thật).
- Chữ/dự án: sửa `src/content/*.ts`.

## Asset
Có thật: logo gốc, 14 ảnh tạo bằng ChatGPT (core-torus, web-glass đã tách alpha; 6 thumbnail cắt từ lưới), 4 video loop.
Cần thay khi có bản tốt hơn: 4 video là chuyển động nhẹ (zoom/trôi/ánh sáng) trên ảnh tĩnh, không phải video quay; ảnh 1672×941 nên không in hay phóng to; mọi dự án/khách trong trang là Concept minh họa, không phải dự án đã hoàn thành.

## Giới hạn
Không dùng Codex (đang hết hạn mức), đội agent Claude làm. Nội dung tiếng Anh theo ảnh mẫu. Chưa có backend: form demo tự ghi rõ không gửi đi đâu.
