-- Bổ sung an toàn, chạy lại được trên database v2 (không xóa dữ liệu).
CREATE TABLE IF NOT EXISTS utility_rates (
 property_id BIGINT UNSIGNED NOT NULL,
 type ENUM('ELECTRIC','WATER') NOT NULL,
 unit_price DECIMAL(14,2) NOT NULL,
 PRIMARY KEY(property_id,type), FOREIGN KEY(property_id) REFERENCES properties(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS expenses (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 owner_user_id BIGINT UNSIGNED NOT NULL, property_id BIGINT UNSIGNED NULL,
 title VARCHAR(200) NOT NULL, category ENUM('REPAIR','UTILITY','OPERATING','OTHER') NOT NULL,
 amount DECIMAL(14,2) NOT NULL, expense_date DATE NOT NULL, note TEXT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 INDEX(owner_user_id,expense_date), FOREIGN KEY(owner_user_id) REFERENCES users(id), FOREIGN KEY(property_id) REFERENCES properties(id)
);
CREATE TABLE IF NOT EXISTS deposit_transactions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, contract_id BIGINT UNSIGNED NOT NULL,
 type ENUM('RECEIVE','REFUND','DEDUCT') NOT NULL, amount DECIMAL(14,2) NOT NULL, note VARCHAR(500) NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(contract_id) REFERENCES contracts(id)
);
-- Thêm vai trò khách thuê, giữ nguyên vai trò và dữ liệu v2.
ALTER TABLE users MODIFY COLUMN role ENUM('LANDLORD','STAFF','TENANT') NOT NULL DEFAULT 'LANDLORD';
CREATE TABLE IF NOT EXISTS tenant_accounts (
 tenant_id BIGINT UNSIGNED PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL UNIQUE,
 FOREIGN KEY(tenant_id) REFERENCES tenants(id), FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS tenant_maintenance (
 request_id BIGINT UNSIGNED PRIMARY KEY, tenant_id BIGINT UNSIGNED NOT NULL,
 FOREIGN KEY(request_id) REFERENCES maintenance_requests(id), FOREIGN KEY(tenant_id) REFERENCES tenants(id)
);
