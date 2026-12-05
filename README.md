# TrọManager v3 — Hệ thống quản lý phòng trọ & nhà cho thuê

Phiên bản nâng cấp từ v2, giữ hai dự án React và Express TypeScript riêng, MySQL 8.4 qua Docker Compose. Các tài liệu phân tích, User Story, đặc tả API và ERD gốc vẫn được giữ trong thư mục backend để đối chiếu. Xem `HUONG_DAN_V3.md` và `KIEM_THU_VA_PHAM_VI.md` để biết phần đã triển khai, cách demo và giới hạn.

## Chạy nhanh trên Windows / VS Code

Cần Docker Desktop đang chạy, Node.js 22.16+ (khuyến nghị Node 22 LTS mới nhất), npm và Internet để tải dependencies/image Docker. Mở thư mục đã giải nén bằng VS Code. **Không chạy `docker compose down -v` nếu muốn giữ dữ liệu.**

Terminal 1 (PowerShell):

```powershell
cd Phong-tro-nha-cho-thue-backend
Copy-Item .env.example .env
# Mở .env và thay các mật khẩu, JWT_SECRET bằng giá trị riêng (>=32 ký tự).
docker compose up -d --build
# Luôn chạy migration này nếu dùng lại volume v2; trên database mới có thể chạy lại an toàn.
$OutputEncoding = New-Object System.Text.UTF8Encoding($false)
Get-Content -Raw -Encoding UTF8 database\upgrade-v3.sql | docker compose exec -T mysql sh -c 'mysql --default-character-set=utf8mb4 -u root -p"$MYSQL_ROOT_PASSWORD" rental_management'
docker compose ps
```

Vào `http://localhost:3000/health` để kiểm tra backend kết nối database.
Sau khi đăng ký tài khoản chủ nhà, có thể nạp dữ liệu demo cố định. Script dùng UTF-8, chạy lại an toàn và sửa cả dữ liệu demo bị lỗi mã hóa từ lần chạy trước:

```powershell
Get-Content -Raw -Encoding UTF8 database\seed-demo.sql | docker compose exec -T mysql sh -c 'mysql --default-character-set=utf8mb4 -u root -p"$MYSQL_ROOT_PASSWORD" rental_management'
```

Script gắn dữ liệu mẫu vào tài khoản chủ nhà đang hoạt động được tạo gần nhất. Chỉ dùng dữ liệu này cho môi trường demo cục bộ.

Terminal 2:

```powershell
cd Phong-tro-nha-cho-thue-frontend
npm ci
npm run dev
```

Mở `http://localhost:5173`, đăng ký tài khoản chủ nhà. Frontend dùng Vite proxy sang API port 3000. Không cần tài khoản mặc định, không có mật khẩu mẫu cố định. Nếu port API được đổi, chỉnh `vite.config.js` tương ứng.

Trên Bash / GitHub Codespaces, thay lệnh copy và migration bằng:

```bash
cp .env.example .env
docker compose up -d --build
docker compose exec -T mysql sh -c 'mysql --default-character-set=utf8mb4 -u root -p"$MYSQL_ROOT_PASSWORD" rental_management' < database/upgrade-v3.sql
docker compose exec -T mysql sh -c 'mysql --default-character-set=utf8mb4 -u root -p"$MYSQL_ROOT_PASSWORD" rental_management' < database/seed-demo.sql
```

Chuyển tiếp port 5173; proxy gọi port 3000 trong cùng Codespace. Khi triển khai frontend trên Vercel, đặt biến `VITE_API_BASE=https://<backend-public>/api/v1` trước build, cấu hình `CORS_ORIGIN` backend đúng origin HTTPS của frontend và deploy backend/MySQL riêng. `vercel.json` đã bổ sung SPA rewrite; không dùng Vercel frontend làm máy chủ Express nếu chưa cấu hình riêng.

## Kiểm thử

Từ thư mục gốc, khi API đã chạy:

```powershell
node tests/smoke.mjs
```

Script tạo dữ liệu thử riêng theo timestamp và kiểm tra kết quả thực tế. Không chạy trên cơ sở dữ liệu sản xuất. Dữ liệu được giữ lại để đối chiếu.
