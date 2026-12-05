# Phạm vi và kiểm thử phiên bản 3

## Đối chiếu 15 User Story gốc

| US | Chức năng hiện có trong mã nguồn v3 | Phạm vi / lưu ý |
|---|---|---|
| US01–03 | Khu trọ/phòng: thêm sửa xem xóa có ràng buộc; tìm kiếm, lọc trạng thái, phân trang | Xóa bản ghi đã có FK bị từ chối; phân trang frontend |
| US04 | Hồ sơ khách thuê, lịch sử thuê, ngừng quản lý, cấp tài khoản | Giữ lịch sử khách không hoạt động |
| US05–06 | Tạo, xem, gia hạn, kết thúc hợp đồng; cập nhật trạng thái phòng | Chưa có chỉnh sửa toàn bộ hợp đồng đã ký hoặc bản ký điện tử |
| US07–08 | Cấu hình đơn giá, dịch vụ, nhập/sửa chỉ số, tự tính, lưu giá snapshot | Đơn giá cố định theo công thức US08; chưa tích hợp OCR/điện bậc thang |
| US09–10 | Tạo đơn lẻ/hàng loạt, xem hóa đơn và từng khoản, in/lưu PDF, portal khách thuê | Hóa đơn đã lập giữ snapshot; chưa có cơ chế hủy/điều chỉnh chứng từ riêng |
| US11 | Ghi nhận tiền mặt/chuyển khoản, trả một phần, kiểm tra vượt nợ | Chủ nhà xác nhận thực nhận |
| US12 | Xem công nợ và lịch sử thanh toán | **Chưa tích hợp cổng thanh toán trực tuyến/webhook thật**, không mô phỏng giao dịch thành công như giao dịch thật |
| US13 | Gửi yêu cầu, xem danh sách, cập nhật trạng thái sửa chữa | Chưa phân công nhà thầu/kỹ thuật viên riêng |
| US14 | Dashboard số liệu MySQL, biểu đồ thu/chi, báo cáo công nợ, cảnh báo, thông báo nội bộ | Không gửi SMS/email/push bên ngoài |
| US15 | Đăng nhập/đăng ký, JWT, bcrypt, 3 vai trò, khóa tài khoản, đổi mật khẩu, hồ sơ, audit | Chưa có System Administrator toàn hệ thống hoặc ma trận quyền tùy chỉnh từng nhân viên |

Tính năng bổ sung: sổ tiền cọc (thu/hoàn/khấu trừ), chi phí, báo cáo thu chi, batch invoice có kết quả từng hợp đồng, cổng khách thuê, xuất CSV, giao diện responsive, URL riêng từng trang. Audit ghi best-effort sau phản hồi thành công, không phải sổ kiểm toán bất biến; không ghi body/mật khẩu. Cảnh báo tính theo dữ liệu hiện tại khi tải, không có tác vụ lập lịch chạy nền. Không có webhook thanh toán, OCR, dịch vụ email hay khóa API bên thứ ba.

## Kiểm tra đã thực hiện trong môi trường tạo ZIP

- Đã kiểm tra cú pháp TypeScript/JSX qua TypeScript transpileModule, không báo lỗi cú pháp.
- Đã đối chiếu các đường dẫn API và cấu trúc bảng bổ sung; migration dùng CREATE TABLE IF NOT EXISTS và ALTER role giữ dữ liệu cũ.
- **Chưa chạy npm ci thành công, build Vite/tsc đầy đủ hoặc chạy Docker/MySQL và test API thực tế:** môi trường không phân giải được registry.npmjs.org, không có Docker/MySQL CLI. Không xác nhận các yêu cầu hiệu năng, bảo mật toàn diện, 100 người đồng thời, uptime 24/7.
- Script `tests/smoke.mjs` được cung cấp để chạy kiểm thử tích hợp thật sau khi khởi động trên máy của sinh viên. Kịch bản không tự xóa dữ liệu kiểm thử.

## Checklist trước khi nộp

- [ ] `docker compose up -d --build` thành công, `/health` trả connected.
- [ ] `npm ci` và `npm run build` frontend thành công.
- [ ] `node tests/smoke.mjs` chạy hết, không có assert fail.
- [ ] Demo chủ nhà, nhân viên, khách thuê; F5 tại từng trang.
- [ ] Kiểm thử trên màn hình mobile; in hóa đơn và xuất CSV.
- [ ] Kiểm tra các thao tác sai: trùng phòng/kỳ, chỉ số giảm, hợp đồng hết hạn, thanh toán vượt nợ, chủ nhà khác truy cập ID.
- [ ] Không commit `.env`, mật khẩu, `node_modules`, `dist` hoặc dữ liệu cá nhân thật lên GitHub.

## Schema v3

`utility_rates` (property_id + type), `expenses` (owner_user_id, property_id), `deposit_transactions` (contract_id), `tenant_accounts` (tenant_id ↔ user_id), `tenant_maintenance` (request_id ↔ tenant_id). Cột users.role mở rộng TENANT. Các tài liệu v2 là đặc tả gốc; xem `database/upgrade-v3.sql` để biết schema thực thi bổ sung. Khi cập nhật database v2, sao lưu trước rồi chạy migration theo README. Không tự xóa hoặc thay dữ liệu v2.
