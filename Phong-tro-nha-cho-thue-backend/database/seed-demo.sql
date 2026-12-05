-- Idempotent demo data for the most recently created active landlord account.
-- Normalizes its own demo records; it does not delete or modify user-entered records.
SET NAMES utf8mb4;
START TRANSACTION;

SET @demo_owner_id := (
  SELECT id FROM users
  WHERE role = 'LANDLORD' AND status = 'ACTIVE'
  ORDER BY id DESC
  LIMIT 1
);

SET @demo_property_id := (
  SELECT p.id FROM properties p
  WHERE p.owner_user_id = @demo_owner_id
    AND p.name LIKE '%DEMO'
    AND EXISTS (SELECT 1 FROM rooms r WHERE r.property_id = p.id AND r.room_name = 'A101')
  ORDER BY p.id LIMIT 1
);
UPDATE properties
SET name = 'Khu trọ mẫu - TrọManager DEMO',
    address = '123 Đường Minh Họa, Quận 1, TP. Hồ Chí Minh'
WHERE id = @demo_property_id;

INSERT INTO properties (owner_user_id, name, address)
SELECT @demo_owner_id, 'Khu trọ mẫu - TrọManager DEMO', '123 Đường Minh Họa, Quận 1, TP. Hồ Chí Minh'
WHERE @demo_owner_id IS NOT NULL AND @demo_property_id IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM properties
    WHERE owner_user_id = @demo_owner_id AND name = 'Khu trọ mẫu - TrọManager DEMO'
  );
SET @demo_property_id := (
  SELECT id FROM properties
  WHERE owner_user_id = @demo_owner_id AND name = 'Khu trọ mẫu - TrọManager DEMO'
  ORDER BY id LIMIT 1
);

INSERT INTO rooms (property_id, room_name, price, area, description, status)
SELECT @demo_property_id, 'A101', 2500000, 24, 'Phòng có cửa sổ, máy lạnh', 'OCCUPIED'
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A101'
);
INSERT INTO rooms (property_id, room_name, price, area, description, status)
SELECT @demo_property_id, 'A102', 3200000, 30, 'Phòng ban công, nội thất cơ bản', 'OCCUPIED'
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A102'
);
INSERT INTO rooms (property_id, room_name, price, area, description, status)
SELECT @demo_property_id, 'A103', 2000000, 20, 'Phòng trống, có chỗ để xe', 'VACANT'
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A103'
);
INSERT INTO rooms (property_id, room_name, price, area, description, status)
SELECT @demo_property_id, 'A104', 1800000, 18, 'Đang bảo trì hệ thống nước', 'MAINTENANCE'
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A104'
);

SET @demo_room_1 := (SELECT id FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A101' LIMIT 1);
SET @demo_room_2 := (SELECT id FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A102' LIMIT 1);
SET @demo_room_3 := (SELECT id FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A103' LIMIT 1);
SET @demo_room_4 := (SELECT id FROM rooms WHERE property_id = @demo_property_id AND room_name = 'A104' LIMIT 1);
UPDATE rooms SET description = 'Phòng có cửa sổ, máy lạnh' WHERE id = @demo_room_1;
UPDATE rooms SET description = 'Phòng ban công, nội thất cơ bản' WHERE id = @demo_room_2;
UPDATE rooms SET description = 'Phòng trống, có chỗ để xe' WHERE id = @demo_room_3;
UPDATE rooms SET description = 'Đang bảo trì hệ thống nước' WHERE id = @demo_room_4;

INSERT INTO tenants (owner_user_id, full_name, phone, email, identity_number)
SELECT @demo_owner_id, 'Nguyễn Minh Anh', '0900000101', 'minh.anh@example.test', 'DEMO-CCCD-0101'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM tenants WHERE owner_user_id = @demo_owner_id AND email = 'minh.anh@example.test'
);
INSERT INTO tenants (owner_user_id, full_name, phone, email, identity_number)
SELECT @demo_owner_id, 'Trần Quốc Bảo', '0900000102', 'quoc.bao@example.test', 'DEMO-CCCD-0102'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM tenants WHERE owner_user_id = @demo_owner_id AND email = 'quoc.bao@example.test'
);
INSERT INTO tenants (owner_user_id, full_name, phone, email, identity_number)
SELECT @demo_owner_id, 'Lê Thu Hà', '0900000103', 'thu.ha@example.test', 'DEMO-CCCD-0103'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM tenants WHERE owner_user_id = @demo_owner_id AND email = 'thu.ha@example.test'
);
UPDATE tenants SET full_name = 'Nguyễn Minh Anh' WHERE owner_user_id = @demo_owner_id AND email = 'minh.anh@example.test';
UPDATE tenants SET full_name = 'Trần Quốc Bảo' WHERE owner_user_id = @demo_owner_id AND email = 'quoc.bao@example.test';
UPDATE tenants SET full_name = 'Lê Thu Hà' WHERE owner_user_id = @demo_owner_id AND email = 'thu.ha@example.test';

SET @demo_tenant_1 := (SELECT id FROM tenants WHERE owner_user_id = @demo_owner_id AND email = 'minh.anh@example.test' LIMIT 1);
SET @demo_tenant_2 := (SELECT id FROM tenants WHERE owner_user_id = @demo_owner_id AND email = 'quoc.bao@example.test' LIMIT 1);
SET @demo_tenant_3 := (SELECT id FROM tenants WHERE owner_user_id = @demo_owner_id AND email = 'thu.ha@example.test' LIMIT 1);

INSERT INTO contracts (room_id, tenant_id, start_date, end_date, rent_price, deposit_amount, status)
SELECT @demo_room_1, @demo_tenant_1, '2026-06-01', '2027-05-31', 2500000, 5000000, 'ACTIVE'
WHERE @demo_room_1 IS NOT NULL AND @demo_tenant_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM contracts WHERE room_id = @demo_room_1 AND tenant_id = @demo_tenant_1 AND start_date = '2026-06-01'
);
INSERT INTO contracts (room_id, tenant_id, start_date, end_date, rent_price, deposit_amount, status)
SELECT @demo_room_2, @demo_tenant_2, '2026-09-01', '2027-08-31', 3200000, 6400000, 'ACTIVE'
WHERE @demo_room_2 IS NOT NULL AND @demo_tenant_2 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM contracts WHERE room_id = @demo_room_2 AND tenant_id = @demo_tenant_2 AND start_date = '2026-09-01'
);
INSERT INTO contracts (room_id, tenant_id, start_date, end_date, rent_price, deposit_amount, status)
SELECT @demo_room_3, @demo_tenant_3, '2025-01-01', '2025-10-31', 2000000, 4000000, 'ENDED'
WHERE @demo_room_3 IS NOT NULL AND @demo_tenant_3 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM contracts WHERE room_id = @demo_room_3 AND tenant_id = @demo_tenant_3 AND start_date = '2025-01-01'
);

SET @demo_contract_1 := (SELECT id FROM contracts WHERE room_id = @demo_room_1 AND tenant_id = @demo_tenant_1 AND start_date = '2026-06-01' LIMIT 1);
SET @demo_contract_2 := (SELECT id FROM contracts WHERE room_id = @demo_room_2 AND tenant_id = @demo_tenant_2 AND start_date = '2026-09-01' LIMIT 1);
SET @demo_contract_3 := (SELECT id FROM contracts WHERE room_id = @demo_room_3 AND tenant_id = @demo_tenant_3 AND start_date = '2025-01-01' LIMIT 1);

UPDATE services SET unit = 'phòng/tháng'
WHERE property_id = @demo_property_id AND name = 'Wi-Fi';
UPDATE services SET name = 'Gửi xe', unit = 'xe/tháng'
WHERE property_id = @demo_property_id AND price = 100000;

INSERT INTO services (property_id, name, unit, price)
SELECT @demo_property_id, 'Wi-Fi', 'phòng/tháng', 120000
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM services WHERE property_id = @demo_property_id AND name = 'Wi-Fi'
);
INSERT INTO services (property_id, name, unit, price)
SELECT @demo_property_id, 'Gửi xe', 'xe/tháng', 100000
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM services WHERE property_id = @demo_property_id AND name = 'Gửi xe'
);
SET @demo_wifi_id := (SELECT id FROM services WHERE property_id = @demo_property_id AND name = 'Wi-Fi' LIMIT 1);

INSERT INTO utility_rates (property_id, type, unit_price)
SELECT @demo_property_id, 'ELECTRIC', 3500
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM utility_rates WHERE property_id = @demo_property_id AND type = 'ELECTRIC'
);
INSERT INTO utility_rates (property_id, type, unit_price)
SELECT @demo_property_id, 'WATER', 18000
WHERE @demo_property_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM utility_rates WHERE property_id = @demo_property_id AND type = 'WATER'
);

INSERT INTO meter_readings (contract_id, type, period, previous_value, current_value, unit_price, amount)
SELECT @demo_contract_1, 'ELECTRIC', '2026-12', 1200, 1340, 3500, 490000
WHERE @demo_contract_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM meter_readings WHERE contract_id = @demo_contract_1 AND type = 'ELECTRIC' AND period = '2026-12'
);
INSERT INTO meter_readings (contract_id, type, period, previous_value, current_value, unit_price, amount)
SELECT @demo_contract_1, 'WATER', '2026-12', 230, 238, 18000, 144000
WHERE @demo_contract_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM meter_readings WHERE contract_id = @demo_contract_1 AND type = 'WATER' AND period = '2026-12'
);
INSERT INTO meter_readings (contract_id, type, period, previous_value, current_value, unit_price, amount)
SELECT @demo_contract_2, 'ELECTRIC', '2026-11', 980, 1090, 3500, 385000
WHERE @demo_contract_2 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM meter_readings WHERE contract_id = @demo_contract_2 AND type = 'ELECTRIC' AND period = '2026-11'
);
INSERT INTO meter_readings (contract_id, type, period, previous_value, current_value, unit_price, amount)
SELECT @demo_contract_2, 'WATER', '2026-11', 180, 187, 18000, 126000
WHERE @demo_contract_2 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM meter_readings WHERE contract_id = @demo_contract_2 AND type = 'WATER' AND period = '2026-11'
);

INSERT INTO invoices (contract_id, billing_period, total_amount, paid_amount, status, due_date)
SELECT @demo_contract_1, '2026-12', 3254000, 1000000, 'PARTIAL', '2026-12-02'
WHERE @demo_contract_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM invoices WHERE contract_id = @demo_contract_1 AND billing_period = '2026-12'
);
INSERT INTO invoices (contract_id, billing_period, total_amount, paid_amount, status, due_date)
SELECT @demo_contract_2, '2026-11', 3831000, 3831000, 'PAID', '2026-11-25'
WHERE @demo_contract_2 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM invoices WHERE contract_id = @demo_contract_2 AND billing_period = '2026-11'
);
SET @demo_invoice_1 := (SELECT id FROM invoices WHERE contract_id = @demo_contract_1 AND billing_period = '2026-12' LIMIT 1);
SET @demo_invoice_2 := (SELECT id FROM invoices WHERE contract_id = @demo_contract_2 AND billing_period = '2026-11' LIMIT 1);

UPDATE invoice_items SET item_name = 'Tiền thuê phòng' WHERE invoice_id = @demo_invoice_1 AND amount = 2500000;
UPDATE invoice_items SET item_name = 'Tiền điện' WHERE invoice_id = @demo_invoice_1 AND amount = 490000;
UPDATE invoice_items SET item_name = 'Tiền nước' WHERE invoice_id = @demo_invoice_1 AND amount = 144000;
UPDATE invoice_items SET item_name = 'Wi-Fi' WHERE invoice_id = @demo_invoice_1 AND service_id = @demo_wifi_id;
UPDATE invoice_items SET item_name = 'Tiền thuê phòng' WHERE invoice_id = @demo_invoice_2 AND amount = 3200000;
UPDATE invoice_items SET item_name = 'Tiền điện' WHERE invoice_id = @demo_invoice_2 AND amount = 385000;
UPDATE invoice_items SET item_name = 'Tiền nước' WHERE invoice_id = @demo_invoice_2 AND amount = 126000;
UPDATE invoice_items SET item_name = 'Wi-Fi' WHERE invoice_id = @demo_invoice_2 AND service_id = @demo_wifi_id;

INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_1, NULL, 'Tiền thuê phòng', 1, 2500000, 2500000
WHERE @demo_invoice_1 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_1 AND item_name = 'Tiền thuê phòng');
INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_1, NULL, 'Tiền điện', 140, 3500, 490000
WHERE @demo_invoice_1 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_1 AND item_name = 'Tiền điện');
INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_1, NULL, 'Tiền nước', 8, 18000, 144000
WHERE @demo_invoice_1 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_1 AND item_name = 'Tiền nước');
INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_1, @demo_wifi_id, 'Wi-Fi', 1, 120000, 120000
WHERE @demo_invoice_1 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_1 AND item_name = 'Wi-Fi');
INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_2, NULL, 'Tiền thuê phòng', 1, 3200000, 3200000
WHERE @demo_invoice_2 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_2 AND item_name = 'Tiền thuê phòng');
INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_2, NULL, 'Tiền điện', 110, 3500, 385000
WHERE @demo_invoice_2 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_2 AND item_name = 'Tiền điện');
INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_2, NULL, 'Tiền nước', 7, 18000, 126000
WHERE @demo_invoice_2 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_2 AND item_name = 'Tiền nước');
INSERT INTO invoice_items (invoice_id, service_id, item_name, quantity, unit_price, amount)
SELECT @demo_invoice_2, @demo_wifi_id, 'Wi-Fi', 1, 120000, 120000
WHERE @demo_invoice_2 IS NOT NULL AND NOT EXISTS (SELECT 1 FROM invoice_items WHERE invoice_id = @demo_invoice_2 AND item_name = 'Wi-Fi');

INSERT INTO payments (invoice_id, amount, method, reference_code, created_at)
SELECT @demo_invoice_1, 1000000, 'BANK_TRANSFER', 'DEMO-THU-2026-12-01', '2026-12-04 10:30:00'
WHERE @demo_invoice_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM payments WHERE reference_code = 'DEMO-THU-2026-12-01'
);
INSERT INTO payments (invoice_id, amount, method, reference_code, created_at)
SELECT @demo_invoice_2, 3831000, 'CASH', 'DEMO-THU-2026-11-01', '2026-11-22 09:15:00'
WHERE @demo_invoice_2 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM payments WHERE reference_code = 'DEMO-THU-2026-11-01'
);

INSERT INTO deposit_transactions (contract_id, type, amount, note, created_at)
SELECT @demo_contract_1, 'RECEIVE', 5000000, 'Thu cọc khi ký hợp đồng (dữ liệu mẫu)', '2026-06-01 09:00:00'
WHERE @demo_contract_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM deposit_transactions WHERE contract_id = @demo_contract_1 AND type = 'RECEIVE' AND amount = 5000000 AND created_at = '2026-06-01 09:00:00'
);
INSERT INTO deposit_transactions (contract_id, type, amount, note, created_at)
SELECT @demo_contract_1, 'DEDUCT', 250000, 'Khấu trừ vệ sinh khi bàn giao (dữ liệu mẫu)', '2026-12-01 09:00:00'
WHERE @demo_contract_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM deposit_transactions WHERE contract_id = @demo_contract_1 AND type = 'DEDUCT' AND amount = 250000 AND created_at = '2026-12-01 09:00:00'
);
INSERT INTO deposit_transactions (contract_id, type, amount, note, created_at)
SELECT @demo_contract_2, 'RECEIVE', 6400000, 'Thu đủ tiền cọc hợp đồng (dữ liệu mẫu)', '2026-09-01 09:00:00'
WHERE @demo_contract_2 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM deposit_transactions WHERE contract_id = @demo_contract_2 AND type = 'RECEIVE' AND amount = 6400000 AND created_at = '2026-09-01 09:00:00'
);
UPDATE deposit_transactions SET note = 'Thu cọc khi ký hợp đồng (dữ liệu mẫu)'
WHERE contract_id = @demo_contract_1 AND type = 'RECEIVE' AND amount = 5000000 AND created_at = '2026-06-01 09:00:00';
UPDATE deposit_transactions SET note = 'Khấu trừ vệ sinh khi bàn giao (dữ liệu mẫu)'
WHERE contract_id = @demo_contract_1 AND type = 'DEDUCT' AND amount = 250000 AND created_at = '2026-12-01 09:00:00';
UPDATE deposit_transactions SET note = 'Thu đủ tiền cọc hợp đồng (dữ liệu mẫu)'
WHERE contract_id = @demo_contract_2 AND type = 'RECEIVE' AND amount = 6400000 AND created_at = '2026-09-01 09:00:00';

INSERT INTO expenses (owner_user_id, property_id, title, category, amount, expense_date, note)
SELECT @demo_owner_id, @demo_property_id, 'Sửa máy bơm nước', 'REPAIR', 650000, '2026-12-01', 'Thay phao và kiểm tra đường ống'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM expenses WHERE owner_user_id = @demo_owner_id AND property_id = @demo_property_id AND amount = 650000 AND expense_date = '2026-12-01'
);
INSERT INTO expenses (owner_user_id, property_id, title, category, amount, expense_date, note)
SELECT @demo_owner_id, @demo_property_id, 'Tiền điện khu vực chung', 'UTILITY', 420000, '2026-11-05', 'Hóa đơn điện hành lang'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM expenses WHERE owner_user_id = @demo_owner_id AND property_id = @demo_property_id AND amount = 420000 AND expense_date = '2026-11-05'
);
INSERT INTO expenses (owner_user_id, property_id, title, category, amount, expense_date, note)
SELECT @demo_owner_id, @demo_property_id, 'Vệ sinh định kỳ', 'OPERATING', 300000, '2026-10-20', 'Chi phí vệ sinh khu trọ'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM expenses WHERE owner_user_id = @demo_owner_id AND property_id = @demo_property_id AND amount = 300000 AND expense_date = '2026-10-20'
);
UPDATE expenses SET title = 'Sửa máy bơm nước', note = 'Thay phao và kiểm tra đường ống'
WHERE owner_user_id = @demo_owner_id AND property_id = @demo_property_id AND amount = 650000 AND expense_date = '2026-12-01';
UPDATE expenses SET title = 'Tiền điện khu vực chung', note = 'Hóa đơn điện hành lang'
WHERE owner_user_id = @demo_owner_id AND property_id = @demo_property_id AND amount = 420000 AND expense_date = '2026-11-05';
UPDATE expenses SET title = 'Vệ sinh định kỳ', note = 'Chi phí vệ sinh khu trọ'
WHERE owner_user_id = @demo_owner_id AND property_id = @demo_property_id AND amount = 300000 AND expense_date = '2026-10-20';

INSERT INTO maintenance_requests (room_id, title, description, status, created_at)
SELECT @demo_room_4, 'Kiểm tra rò rỉ đường nước', 'Có vết ẩm gần khu vực bồn rửa.', 'NEW', '2026-12-03 08:00:00'
WHERE @demo_room_4 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM maintenance_requests WHERE room_id = @demo_room_4 AND created_at = '2026-12-03 08:00:00'
);
INSERT INTO maintenance_requests (room_id, title, description, status, created_at)
SELECT @demo_room_1, 'Thay bóng đèn hành lang', 'Đã thay bóng đèn LED.', 'COMPLETED', '2026-11-12 08:00:00'
WHERE @demo_room_1 IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM maintenance_requests WHERE room_id = @demo_room_1 AND created_at = '2026-11-12 08:00:00'
);
UPDATE maintenance_requests SET title = 'Kiểm tra rò rỉ đường nước', description = 'Có vết ẩm gần khu vực bồn rửa.'
WHERE room_id = @demo_room_4 AND created_at = '2026-12-03 08:00:00';
UPDATE maintenance_requests SET title = 'Thay bóng đèn hành lang', description = 'Đã thay bóng đèn LED.'
WHERE room_id = @demo_room_1 AND created_at = '2026-11-12 08:00:00';

INSERT INTO notifications (user_id, title, content, is_read, created_at)
SELECT @demo_owner_id, 'Hóa đơn phòng A101 còn công nợ', 'Hóa đơn kỳ 2026-12 còn 2.254.000 ₫ cần theo dõi.', FALSE, '2026-12-04 08:00:00'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM notifications WHERE user_id = @demo_owner_id AND created_at = '2026-12-04 08:00:00'
);
INSERT INTO notifications (user_id, title, content, is_read, created_at)
SELECT @demo_owner_id, 'Yêu cầu sửa chữa phòng A104', 'Vui lòng kiểm tra yêu cầu rò rỉ đường nước.', TRUE, '2026-12-03 08:30:00'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM notifications WHERE user_id = @demo_owner_id AND created_at = '2026-12-03 08:30:00'
);
UPDATE notifications SET title = 'Hóa đơn phòng A101 còn công nợ', content = 'Hóa đơn kỳ 2026-12 còn 2.254.000 ₫ cần theo dõi.'
WHERE user_id = @demo_owner_id AND created_at = '2026-12-04 08:00:00';
UPDATE notifications SET title = 'Yêu cầu sửa chữa phòng A104', content = 'Vui lòng kiểm tra yêu cầu rò rỉ đường nước.'
WHERE user_id = @demo_owner_id AND created_at = '2026-12-03 08:30:00';

INSERT INTO users (full_name, email, password_hash, role, owner_user_id, status, created_at)
SELECT 'Nhân viên mẫu', 'demo.staff@example.test', '!disabled-demo-account!', 'STAFF', @demo_owner_id, 'DISABLED', '2026-12-01 09:00:00'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'demo.staff@example.test'
);
UPDATE users SET full_name = 'Nhân viên mẫu' WHERE owner_user_id = @demo_owner_id AND email = 'demo.staff@example.test';

INSERT INTO audit_logs (user_id, action, entity_name, entity_id, created_at)
SELECT @demo_owner_id, 'CREATE', 'properties', @demo_property_id, '2026-12-01 09:00:00'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM audit_logs WHERE user_id = @demo_owner_id AND action = 'CREATE' AND entity_name = 'properties' AND entity_id = @demo_property_id AND created_at = '2026-12-01 09:00:00'
);
INSERT INTO audit_logs (user_id, action, entity_name, entity_id, created_at)
SELECT @demo_owner_id, 'CREATE', 'contracts', @demo_contract_1, '2026-12-01 09:05:00'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM audit_logs WHERE user_id = @demo_owner_id AND action = 'CREATE' AND entity_name = 'contracts' AND entity_id = @demo_contract_1 AND created_at = '2026-12-01 09:05:00'
);
INSERT INTO audit_logs (user_id, action, entity_name, entity_id, created_at)
SELECT @demo_owner_id, 'CREATE', 'invoices', @demo_invoice_1, '2026-12-01 09:10:00'
WHERE @demo_owner_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM audit_logs WHERE user_id = @demo_owner_id AND action = 'CREATE' AND entity_name = 'invoices' AND entity_id = @demo_invoice_1 AND created_at = '2026-12-01 09:10:00'
);

COMMIT;
