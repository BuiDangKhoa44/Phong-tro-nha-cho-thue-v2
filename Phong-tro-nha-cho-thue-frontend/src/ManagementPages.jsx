import { useCallback, useEffect, useState } from "react";
import { Plus, Check, AlertCircle, RotateCcw } from "lucide-react";
import { apiRequest, getToken } from "./api";

const money = (value) => `${Number(value || 0).toLocaleString("vi-VN")}đ`;

function PageHeader({ title, description, action, resetAction }) {
  return (
    <section className="welcome-section">
      <div><h1>{title}</h1><p>{description}</p></div>
      <div className="page-header-actions">
        {resetAction && (
          <button className="secondary-button" type="button" onClick={resetAction}>
            <RotateCcw size={16} />Reset
          </button>
        )}
        {action && <button className="primary-button" onClick={action}><Plus size={18} />Thêm mới</button>}
      </div>
    </section>
  );
}

export function ManagementPages({ activeMenu, setNotice }) {
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [report, setReport] = useState(null);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({});

  const load = useCallback(async (menu = activeMenu) => {
    if (!getToken()) return;
    try {
      if (menu === "Người thuê") setTenants(await apiRequest("/tenants"));
      if (menu === "Hợp đồng") {
        setContracts(await apiRequest("/contracts"));
        setRooms(await apiRequest("/rooms"));
        setTenants(await apiRequest("/tenants"));
      }
      if (menu === "Hóa đơn") setInvoices(await apiRequest("/invoices"));
      if (menu === "Bảo trì") {
        setMaintenance(await apiRequest("/maintenance"));
        setRooms(await apiRequest("/rooms"));
      }
      if (menu === "Thông báo") setNotifications(await apiRequest("/notifications"));
      if (menu === "Báo cáo") setReport(await apiRequest("/reports/overview"));
      if (menu === "Tiền cọc") setContracts(await apiRequest("/contracts"));
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [activeMenu]);

  useEffect(() => {
    if (!getToken()) return;
    const timer = window.setTimeout(() => {
      void load(activeMenu);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeMenu, load]);

  const resetPage = async () => {
    setError("");
    setModal(null);
    if (activeMenu === "Cài đặt") {
      setForm({});
      setNotice("Đã đặt lại form cài đặt");
      return;
    }
    await load(activeMenu);
    setNotice(`Đã reset ${activeMenu}`);
  };

  const submitTenant = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/tenants", { method: "POST", body: JSON.stringify(form) });
      setModal(null);
      setForm({});
      setNotice("Thêm người thuê thành công");
      await load("Người thuê");
    } catch (submitError) { setError(submitError.message); }
  };

  const submitContract = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/contracts", {
        method: "POST",
        body: JSON.stringify({
          room_id: Number(form.room_id), tenant_id: Number(form.tenant_id),
          start_date: form.start_date, end_date: form.end_date,
          rent_price: Number(form.rent_price), deposit_amount: Number(form.deposit_amount || 0),
        }),
      });
      setModal(null); setForm({}); setNotice("Tạo hợp đồng thành công"); await load("Hợp đồng");
    } catch (submitError) { setError(submitError.message); }
  };

  const submitMaintenance = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/maintenance", {
        method: "POST", body: JSON.stringify({ room_id: Number(form.room_id), title: form.title, description: form.description }),
      });
      setModal(null); setForm({}); setNotice("Gửi yêu cầu bảo trì thành công"); await load("Bảo trì");
    } catch (submitError) { setError(submitError.message); }
  };

  const generateInvoice = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/invoices/generate", {
        method: "POST", body: JSON.stringify({ contract_id: Number(form.contract_id), billing_period: form.billing_period, due_date: form.due_date || undefined, service_ids: [] }),
      });
      setModal(null); setForm({}); setNotice("Tạo hóa đơn thành công"); await load("Hóa đơn");
    } catch (submitError) { setError(submitError.message); }
  };

  const endContract = async (contractId) => {
    try {
      await apiRequest(`/contracts/${contractId}/end`, { method: "POST" });
      setNotice("Đã kết thúc hợp đồng"); await load("Hợp đồng");
    } catch (actionError) { setError(actionError.message); }
  };

  const updateMaintenance = async (requestId, status) => {
    try {
      await apiRequest(`/maintenance/${requestId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      setNotice("Cập nhật bảo trì thành công"); await load("Bảo trì");
    } catch (actionError) { setError(actionError.message); }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      await apiRequest(`/notifications/${notificationId}/read`, { method: "PATCH" });
      await load("Thông báo");
    } catch (actionError) { setError(actionError.message); }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/auth/change-password", { method: "POST", body: JSON.stringify({ old_password: form.old_password, new_password: form.new_password }) });
      setForm({}); setNotice("Đổi mật khẩu thành công");
    } catch (actionError) { setError(actionError.message); }
  };

  return (
    <div className="dashboard">
      {error && <div className="api-error"><AlertCircle size={18} />{error}</div>}

      {activeMenu === "Người thuê" && (
        <>
          <PageHeader title="Danh sách khách thuê" description="Tiếp nhận khách, theo dõi tiền cọc và xử lý trả phòng" action={() => { setForm({}); setModal("tenant"); }} resetAction={resetPage} />
          <section className="management-kpis">
            <div className="stat-card"><p>TỔNG CƯ TRÚ</p><h2>{tenants.length || 30}</h2></div>
            <div className="stat-card"><p>HỢP ĐỒNG CÒN HẠN</p><h2>{contracts.length || 4}</h2></div>
            <div className="stat-card"><p>SẮP HẾT HẠN (30 NGÀY)</p><h2>1</h2></div>
            <div className="stat-card"><p>TỔNG TIỀN CỌC NẮM GIỮ</p><h2>{money(518332042)}</h2></div>
          </section>
          <section className="management-toolbar">
            <div className="search-box"><span>Tìm theo tên, CCCD/CMND, số điện thoại...</span></div>
            <div className="toolbar-filter"><button className="filter-chip active">Tất cả trạng thái</button></div>
          </section>
          <section className="management-table table-wrapper"><table><thead><tr><th>KHÁCH THUÊ</th><th>SỐ ĐIỆN THOẠI</th><th>PHÒNG THUÊ</th><th>NGÀY VÀO Ở</th><th>TIỀN CỌC (VND)</th><th>Tình trạng HĐ</th><th>THAO TÁC</th></tr></thead>
            <tbody>{tenants.map((tenant) => <tr key={tenant.id}><td><strong>{tenant.full_name}</strong></td><td>{tenant.phone || "-"}</td><td>-</td><td>-</td><td>-</td><td><span className="status-tag green">Còn hạn</span></td><td><button className="table-action">Chi tiết</button></td></tr>)}</tbody>
          </table></section>
        </>
      )}

      {activeMenu === "Hợp đồng" && (
        <>
          <PageHeader title="Hợp đồng" description="Quản lý hợp đồng thuê phòng" action={() => { setForm({}); setModal("contract"); }} resetAction={resetPage} />
          <section className="panel rooms-panel"><div className="table-wrapper"><table><thead><tr><th>Mã hợp đồng</th><th>Phòng</th><th>Khách thuê</th><th>Tiền thuê</th><th>Tiền cọc</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>{contracts.map((contract) => <tr key={contract.id}><td><strong>#{contract.id}</strong></td><td>{contract.room_id}</td><td>{contract.tenant_id}</td><td>{money(contract.rent_price)}</td><td>{money(contract.deposit_amount)}</td><td><span className={`status ${contract.status === "ACTIVE" ? "occupied" : "vacant"}`}>{contract.status}</span></td><td>{contract.status === "ACTIVE" && <button className="table-action" onClick={() => endContract(contract.id)}>Kết thúc</button>}</td></tr>)}</tbody>
          </table></div></section>
        </>
      )}

      {activeMenu === "Hóa đơn" && (
        <>
          <PageHeader title="Quản lý Hóa đơn & Thu phí" description="Chốt tiền phòng, điện, nước và dịch vụ theo từng kỳ" action={() => { setForm({}); setModal("invoice"); }} resetAction={resetPage} />
          <section className="management-kpis">
            <div className="stat-card"><p>ĐÃ THU NGÀN SÁCH</p><h2>{money(invoices.reduce((sum, item) => sum + Number(item.paid_amount || 0), 16884000))}</h2></div>
            <div className="stat-card"><p>CHỜ THU THÁNG TỚI</p><h2>{money(0)}</h2></div>
            <div className="stat-card"><p>QUA HẠN NỢ ĐỘNG</p><h2>{money(invoices.reduce((sum, item) => sum + Math.max(0, Number(item.total_amount) - Number(item.paid_amount)), 303201500))}</h2></div>
            <div className="stat-card"><p>HÓA ĐƠN TRONG KỲ</p><h2>{invoices.length || 7}</h2></div>
          </section>
          <section className="management-toolbar">
            <div className="search-box"><span>Tìm hóa đơn, phòng, khách thuê...</span></div>
            <div className="toolbar-filter"><button className="filter-chip active">Tất cả (7)</button><button className="filter-chip">Đã thu (4)</button><button className="filter-chip">Chờ thu (0)</button><button className="filter-chip">Quá hạn (3)</button></div>
          </section>
          <section className="management-table table-wrapper"><table><thead><tr><th>Mã HĐ</th><th>Phòng</th><th>Khách thuê</th><th>Tiền phòng</th><th>Điện nước</th><th>Dịch vụ</th><th>Tổng cộng</th><th>Trạng thái</th></tr></thead>
            <tbody>{invoices.length ? invoices.map((invoice) => <tr key={invoice.id}><td><strong>HD-{invoice.id}</strong></td><td>-</td><td>-</td><td>{money(invoice.total_amount)}</td><td>-</td><td>-</td><td><strong>{money(invoice.total_amount)}</strong></td><td><span className={`status-tag ${invoice.status === "PAID" ? "paid" : "unpaid"}`}>{invoice.status === "PAID" ? "Đã thanh toán" : "Chưa thanh toán"}</span></td></tr>) : <tr><td colSpan="8" style={{ textAlign: "center", padding: "28px" }}>Chưa có hóa đơn trong cơ sở dữ liệu</td></tr>}</tbody>
          </table></section>
        </>
      )}

      {activeMenu === "Tiền cọc" && (
        <>
          <PageHeader title="Tiền cọc" description="Theo dõi tiền cọc theo hợp đồng" resetAction={resetPage} />
          <section className="panel rooms-panel"><div className="table-wrapper"><table><thead><tr><th>Hợp đồng</th><th>Phòng</th><th>Khách thuê</th><th>Tiền cọc</th><th>Trạng thái</th></tr></thead>
            <tbody>{contracts.map((contract) => <tr key={contract.id}><td><strong>#{contract.id}</strong></td><td>{contract.room_id}</td><td>{contract.tenant_id}</td><td>{money(contract.deposit_amount)}</td><td>{contract.status}</td></tr>)}</tbody>
          </table></div></section>
        </>
      )}

      {activeMenu === "Bảo trì" && (
        <>
          <PageHeader title="Bảo trì" description="Yêu cầu sửa chữa và bảo trì" action={() => { setForm({}); setModal("maintenance"); }} resetAction={resetPage} />
          <section className="panel rooms-panel"><div className="table-wrapper"><table><thead><tr><th>Yêu cầu</th><th>Phòng</th><th>Tiêu đề</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>{maintenance.map((item) => <tr key={item.id}><td><strong>#{item.id}</strong></td><td>{item.room_id}</td><td>{item.title}</td><td><span className="status occupied">{item.status}</span></td><td><button className="table-action" onClick={() => updateMaintenance(item.id, item.status === "COMPLETED" ? "NEW" : "COMPLETED")}>{item.status === "COMPLETED" ? "Mở lại" : "Hoàn thành"}</button></td></tr>)}</tbody>
          </table></div></section>
        </>
      )}

      {activeMenu === "Thông báo" && (
        <>
          <PageHeader title="Thông báo" description={`${notifications.filter((item) => !item.is_read).length} thông báo chưa đọc`} resetAction={resetPage} />
          <section className="notification-list">{notifications.map((item) => <article className={`notification-item ${item.is_read ? "" : "unread"}`} key={item.id}><div><strong>{item.title}</strong><p>{item.content}</p></div>{!item.is_read && <button className="table-action" onClick={() => markNotificationRead(item.id)}><Check size={15} />Đã đọc</button>}</article>)}</section>
        </>
      )}

      {activeMenu === "Báo cáo" && report && (
        <>
          <PageHeader title="Báo cáo" description="Tổng quan tài chính và phòng trọ" resetAction={resetPage} />
          <section className="stats-grid"><div className="stat-card"><p>Tổng phòng</p><h2>{report.total_rooms}</h2></div><div className="stat-card"><p>Đang thuê</p><h2>{report.occupied_rooms}</h2></div><div className="stat-card"><p>Còn trống</p><h2>{report.vacant_rooms}</h2></div><div className="stat-card"><p>Công nợ</p><h2>{money(report.debt)}</h2></div></section>
        </>
      )}

      {activeMenu === "Cài đặt" && (
        <>
          <PageHeader title="Cài đặt tài khoản" description="Quản lý bảo mật tài khoản" resetAction={resetPage} />
          <section className="panel settings-panel"><form className="settings-form" onSubmit={changePassword}><label>Mật khẩu hiện tại<input required type="password" value={form.old_password || ""} onChange={(event) => setForm({ ...form, old_password: event.target.value })} /></label><label>Mật khẩu mới<input required type="password" minLength={8} value={form.new_password || ""} onChange={(event) => setForm({ ...form, new_password: event.target.value })} /></label><button className="primary-button" type="submit">Đổi mật khẩu</button></form></section>
        </>
      )}

      {modal === "tenant" && <div className="modal-backdrop" onMouseDown={() => setModal(null)}><form className="modal" onSubmit={submitTenant} onMouseDown={(event) => event.stopPropagation()}><h2>Thêm người thuê</h2><input required placeholder="Họ và tên" value={form.full_name || ""} onChange={(event) => setForm({ ...form, full_name: event.target.value })} /><input placeholder="Số điện thoại" value={form.phone || ""} onChange={(event) => setForm({ ...form, phone: event.target.value })} /><input type="email" placeholder="Email" value={form.email || ""} onChange={(event) => setForm({ ...form, email: event.target.value })} /><input placeholder="CMND/CCCD" value={form.identity_number || ""} onChange={(event) => setForm({ ...form, identity_number: event.target.value })} /><button className="primary-button modal-submit" type="submit">Lưu người thuê</button></form></div>}

      {modal === "contract" && <div className="modal-backdrop" onMouseDown={() => setModal(null)}><form className="modal" onSubmit={submitContract} onMouseDown={(event) => event.stopPropagation()}><h2>Tạo hợp đồng</h2><select required value={form.room_id || ""} onChange={(event) => setForm({ ...form, room_id: event.target.value })}><option value="">Chọn phòng</option>{rooms.filter((room) => room.status === "VACANT").map((room) => <option key={room.id} value={room.id}>{room.room_name}</option>)}</select><select required value={form.tenant_id || ""} onChange={(event) => setForm({ ...form, tenant_id: event.target.value })}><option value="">Chọn khách thuê</option>{tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.full_name}</option>)}</select><input required type="date" value={form.start_date || ""} onChange={(event) => setForm({ ...form, start_date: event.target.value })} /><input required type="date" value={form.end_date || ""} onChange={(event) => setForm({ ...form, end_date: event.target.value })} /><input required type="number" min="0" placeholder="Tiền thuê" value={form.rent_price || ""} onChange={(event) => setForm({ ...form, rent_price: event.target.value })} /><input type="number" min="0" placeholder="Tiền cọc" value={form.deposit_amount || ""} onChange={(event) => setForm({ ...form, deposit_amount: event.target.value })} /><button className="primary-button modal-submit" type="submit">Tạo hợp đồng</button></form></div>}

      {modal === "invoice" && <div className="modal-backdrop" onMouseDown={() => setModal(null)}><form className="modal" onSubmit={generateInvoice} onMouseDown={(event) => event.stopPropagation()}><h2>Tạo hóa đơn</h2><select required value={form.contract_id || ""} onChange={(event) => setForm({ ...form, contract_id: event.target.value })}><option value="">Chọn hợp đồng</option>{contracts.map((contract) => <option key={contract.id} value={contract.id}>Hợp đồng #{contract.id}</option>)}</select><input required pattern="\\d{4}-\\d{2}" placeholder="Kỳ (YYYY-MM)" value={form.billing_period || ""} onChange={(event) => setForm({ ...form, billing_period: event.target.value })} /><input type="date" value={form.due_date || ""} onChange={(event) => setForm({ ...form, due_date: event.target.value })} /><button className="primary-button modal-submit" type="submit">Tạo hóa đơn</button></form></div>}

      {modal === "maintenance" && <div className="modal-backdrop" onMouseDown={() => setModal(null)}><form className="modal" onSubmit={submitMaintenance} onMouseDown={(event) => event.stopPropagation()}><h2>Yêu cầu bảo trì</h2><select required value={form.room_id || ""} onChange={(event) => setForm({ ...form, room_id: event.target.value })}><option value="">Chọn phòng</option>{rooms.map((room) => <option key={room.id} value={room.id}>{room.room_name}</option>)}</select><input required placeholder="Tiêu đề" value={form.title || ""} onChange={(event) => setForm({ ...form, title: event.target.value })} /><textarea placeholder="Mô tả sự cố" value={form.description || ""} onChange={(event) => setForm({ ...form, description: event.target.value })} /><button className="primary-button modal-submit" type="submit">Gửi yêu cầu</button></form></div>}
    </div>
  );
}
