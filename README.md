# Copyright Portfolio

Một trang portfolio ảnh/video có theo dõi nguồn gốc và trạng thái đăng ký bản quyền cho từng mục: tự sáng tác, có giấy phép sử dụng, hoặc mua lại quyền từ chủ sở hữu gốc. Ảnh public được gắn watermark tự động; file gốc và tài liệu mua bán/giấy phép được lưu riêng tư, chỉ admin truy cập được.

Next.js 14 (App Router) · TypeScript · Tailwind · Drizzle ORM + SQLite (better-sqlite3) · xác thực bằng session cookie ký JWT.

## Cài đặt lần đầu

```bash
npm install
cp .env.example .env
```

Mở `.env` và điền:

- `SESSION_SECRET` — chuỗi ngẫu nhiên dài, tạo bằng `openssl rand -base64 48`
- `ADMIN_PASSWORD_HASH_B64` — tạo bằng lệnh dưới, dùng mật khẩu bạn muốn đăng nhập trang quản trị:

```bash
npm run hash-password -- "mật khẩu của bạn"
```

Dán kết quả vào `.env`. Giá trị này cố ý được base64 hoá — bcrypt hash gốc chứa ký tự `$`, và Docker Compose sẽ hiểu nhầm đó là tham chiếu biến môi trường nếu không mã hoá lại.

Sau đó khởi tạo database:

```bash
npm run db:migrate
npm run dev
```

Mở `http://localhost:3000`, trang quản trị ở `/admin`.

## Deploy bằng Docker (khuyến nghị)

```bash
cp .env.example .env   # điền SESSION_SECRET và ADMIN_PASSWORD_HASH_B64 như trên
docker compose up -d --build
```

Database và toàn bộ file media được lưu trong hai Docker volume (`portfolio_data`, `portfolio_storage`) nên tồn tại qua các lần rebuild container. **Sao lưu định kỳ cả hai volume này** — mất một trong hai là mất dữ liệu hoặc mất file, dù cái còn lại vẫn nguyên.

Một điều cần biết: `better-sqlite3` cài bằng prebuild binary có sẵn trong hầu hết trường hợp, không cần compile. Nếu môi trường build của bạn vì lý do nào đó phải compile từ source, Dockerfile đã cài sẵn `python3 make g++` để việc đó vẫn chạy được — bản thân mình build thử trong sandbox bị chặn domain `nodejs.org` nên không tự kiểm chứng được nhánh dự phòng này chạy hết trót lọt, nhưng đây là cách xử lý tiêu chuẩn cho các gói native binding kiểu này.

## Deploy thủ công (không Docker)

```bash
npm run build
npm run db:migrate
npm start
```

Lưu ý quan trọng nếu bạn định deploy lên nền tảng serverless (Vercel, v.v.): dự án này ghi file trực tiếp lên đĩa (SQLite + ảnh/video upload). Serverless function thường có filesystem tạm thời hoặc chỉ đọc, dữ liệu sẽ biến mất giữa các lần gọi. Dùng một server/VPS chạy liên tục (hoặc Docker ở trên) — đừng deploy serverless trừ khi bạn tự thay lớp lưu trữ bằng S3/Postgres.

## Kiến trúc lưu trữ

Ba nơi lưu file, tách theo mức độ nhạy cảm:

- `storage/public/{id}/watermarked.*` — ảnh đã gắn watermark, phục vụ qua `/api/media/[id]/[filename]`, ai cũng xem được
- `storage/private/{id}/original.*` — ảnh gốc chưa chỉnh sửa, chỉ admin tải được qua `/api/proofs/[id]?field=original`
- `storage/private/{id}/purchase-proof.*`, `license-proof.*` — hợp đồng mua bán, giấy phép, cùng cơ chế riêng tư như trên

Video hiện chưa có watermark tự động (cần ffmpeg, ngoài phạm vi bản này) — file video public chính là file gốc, cân nhắc điều đó nếu nội dung video có giá trị cao.

Cả hai nhánh (public/private) đều nằm ngoài thư mục `public/` mặc định của Next.js, phục vụ qua route handler riêng thay vì static serving — quyết định này đến từ việc `output: "standalone"` không phục vụ ổn định file ghi vào `public/` sau khi server đã khởi động, đã xác minh qua test thực tế trên bản build standalone.

## Về phần "đăng ký bản quyền"

Trạng thái đăng ký (chưa đăng ký / đang chờ / đã đăng ký) trên mỗi mục chỉ là nơi **ghi lại** kết quả một thủ tục pháp lý thực hiện bên ngoài hệ thống — ví dụ tại Cục Bản quyền tác giả. Trang này không tự cấp bản quyền cho ai. Dấu vân tay SHA-256 và mốc thời gian ghi nhận là bằng chứng bổ sung hữu ích, không thay thế đăng ký chính thức.

## Trang Privacy/Terms

Nội dung ở `/privacy` và `/terms` là bản mẫu chung chung, không phải tư vấn pháp lý. Trước khi dùng thật, nên có luật sư rà lại — đặc biệt phần liên quan đến quyền sở hữu nội dung mua lại và giới hạn trách nhiệm, vốn phụ thuộc nhiều vào luật của từng quốc gia.

## Bảo mật

- Một tài khoản admin duy nhất, không có hệ thống nhiều người dùng
- Đăng nhập giới hạn 8 lần thử/15 phút theo IP, vượt quá sẽ bị khoá tạm và trả về `Retry-After`
- Session hết hạn sau 7 ngày, cookie httpOnly
- Giới hạn dung lượng upload: 25MB cho ảnh, 500MB cho video, 15MB cho tài liệu chứng minh

## Lệnh hữu ích

| Lệnh | Chức năng |
|---|---|
| `npm run dev` | Chạy dev server |
| `npm run build` | Build production |
| `npm run db:generate` | Sinh migration mới sau khi sửa `src/lib/schema.ts` |
| `npm run db:migrate` | Áp dụng migration vào database |
| `npm run hash-password -- "..."` | Tạo `ADMIN_PASSWORD_HASH_B64` |
