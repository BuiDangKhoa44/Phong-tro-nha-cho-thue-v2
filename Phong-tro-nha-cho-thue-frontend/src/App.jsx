
import {
  LayoutDashboard,
  Building2,
  Users,
  Receipt,
  Wallet,
  Wrench,
  Bell,
  Settings,
  Search,
  Menu,
  Plus,
  RotateCcw,
  ArrowUpRight,
  Home,
  CalendarDays,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { useEffect, useState } from "react";
import {
  apiRequest,
  getToken,
  login,
  register,
  saveToken,
} from "./api";
import { ManagementPages } from "./ManagementPages";
import "./App.css";

const menuItems = [
  { name: "Tổng quan", key: "Tổng quan", icon: LayoutDashboard },
  { name: "Danh sách phòng", key: "Quản lý phòng", icon: Building2 },
  { name: "Khách thuê", key: "Người thuê", icon: Users },
  { name: "Điện nước & Dịch vụ", key: "Hóa đơn", icon: Receipt },
  { name: "Hóa đơn & Thu phí", key: "Hóa đơn", icon: Wallet },
  { name: "Quản lý chi phí", key: "Bảo trì", icon: Wrench },
  { name: "Báo cáo & Cài đặt", key: "Báo cáo", icon: Settings },
];

const revenueData = [
  { month: "T05", revenue: 24.0, expense: 2.4 },
  { month: "T06", revenue: 25.5, expense: 3.2 },
  { month: "T07", revenue: 27.0, expense: 1.9 },
  { month: "T08", revenue: 25.8, expense: 2.8 },
  { month: "T09", revenue: 24.2, expense: 2.1 },
  { month: "T10", revenue: 16.4, expense: 1.8 },
];

const rooms = [
  { name: "Phòng A101", tenant: "Nguyễn Văn An", price: "3.500.000đ", status: "Đang thuê" },
  { name: "Phòng A102", tenant: "Trần Thị Mai", price: "3.000.000đ", status: "Đang thuê" },
  { name: "Phòng A103", tenant: "Chưa có người thuê", price: "2.800.000đ", status: "Còn trống" },
  { name: "Phòng B201", tenant: "Lê Văn Nam", price: "4.000.000đ", status: "Đang thuê" },
];

function App() {
  const [activeMenu, setActiveMenu] = useState("Tổng quan");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [authForm, setAuthForm] = useState({ fullName: "", email: "", password: "" });
  const [roomOpen, setRoomOpen] = useState(false);
  const [propertyOpen, setPropertyOpen] = useState(false);
  const [properties, setProperties] = useState([]);
  const [apiRooms, setApiRooms] = useState([]);
  const [notice, setNotice] = useState("");
  const [roomForm, setRoomForm] = useState({ propertyId: "", roomName: "", price: "", area: "", description: "" });
  const [propertyForm, setPropertyForm] = useState({ name: "", address: "" });

  useEffect(() => {
    if (!getToken()) return;
    apiRequest("/properties").then(setProperties).catch(() => setProperties([]));
    apiRequest("/rooms").then(setApiRooms).catch(() => setApiRooms([]));
  }, []);

  const refreshData = async () => {
    const [nextProperties, nextRooms] = await Promise.all([
      apiRequest("/properties"),
      apiRequest("/rooms"),
    ]);
    setProperties(nextProperties);
    setApiRooms(nextRooms);
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    setAuthError("");
    try {
      if (authMode === "register") {
        await register(authForm.fullName, authForm.email, authForm.password);
      }
      const data = await login(authForm.email, authForm.password);
      saveToken(data.access_token);
      setAuthOpen(false);
      setNotice("Đăng nhập thành công");
      await refreshData();
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const openRoomModal = () => {
    if (!getToken()) {
      setAuthOpen(true);
      return;
    }
    setRoomOpen(true);
  };

  const handleCreateRoom = async (event) => {
    event.preventDefault();
    setAuthError("");
    try {
      await apiRequest("/rooms", {
        method: "POST",
        body: JSON.stringify({
          property_id: Number(roomForm.propertyId),
          room_name: roomForm.roomName,
          price: Number(roomForm.price),
          area: roomForm.area ? Number(roomForm.area) : undefined,
          description: roomForm.description || undefined,
        }),
      });
      setRoomOpen(false);
      setRoomForm({ propertyId: "", roomName: "", price: "", area: "", description: "" });
      setNotice("Thêm phòng thành công");
      await refreshData();
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const handleCreateProperty = async (event) => {
    event.preventDefault();
    setAuthError("");
    try {
      await apiRequest("/properties", {
        method: "POST",
        body: JSON.stringify(propertyForm),
      });
      setPropertyOpen(false);
      setPropertyForm({ name: "", address: "" });
      setNotice("Thêm khu trọ thành công");
      await refreshData();
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const displayRooms = (apiRooms.length
    ? apiRooms.map((room) => ({
        name: room.room_name,
        tenant: "Chưa có người thuê",
        price: `${Number(room.price).toLocaleString("vi-VN")}đ`,
        status: room.status === "OCCUPIED" ? "Đang thuê" : "Còn trống",
      }))
    : rooms
  ).filter((room) =>
    room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.tenant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = [
    {
      title: "TỔNG SỐ PHÒNG",
      value: "15",
      note: "Lấp đầy: 75%",
      icon: Building2,
      color: "blue",
    },
    {
      title: "DOANH THU DỰ KIẾN",
      value: "320.065.500 đ",
      note: "+677% so với TB",
      icon: Home,
      color: "green",
    },
    {
      title: "TIỀN TRỌ ĐÃ THU",
      value: "16.884.000 đ",
      note: "Tiến độ thu trọ: 70.0%",
      icon: Users,
      color: "orange",
    },
    {
      title: "CÒN NỢ / CHƯA NỘP",
      value: "303.201.500 đ",
      note: "3 phòng chưa nộp",
      icon: Wallet,
      color: "purple",
    },
  ];

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarOpen ? "" : "sidebar-closed"}`}>
        <div className="brand">
          <div className="brand-icon">
            <Building2 size={25} />
          </div>
          {sidebarOpen && (
            <div>
              <h2>TrọManager</h2>
              <span>BẢN QUẢN TRỊ</span>
            </div>
          )}
        </div>

        <div className="menu-label">MENU CHÍNH</div>

        <nav className="navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activeMenu === item.key ? "active" : ""
                }`}
                onClick={() => setActiveMenu(item.key)}
                title={item.name}
              >
                <Icon size={19} />
                {sidebarOpen && <span>{item.name}</span>}
                {item.name === "Thông báo" && sidebarOpen && (
                  <span className="notification-count">3</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setActiveMenu("Cài đặt")}>
            <Settings size={19} />
            {sidebarOpen && <span>Cài đặt</span>}
          </button>
          {sidebarOpen && <p>TrọManager © 2026</p>}
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={22} />
            </button>
            <div>
              <h3>{activeMenu}</h3>
              <p>TRUNG TÂM ĐIỀU HÀNH · CẬP NHẬT 5 PHÚT TRƯỚC</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={17} />
              <input
                placeholder="Tìm kiếm phòng..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <button className="icon-button notification-button" onClick={() => setActiveMenu("Thông báo")}>
              <Bell size={20} />
              <span></span>
            </button>

            <div className="profile">
              <div className="avatar">AD</div>
              <div className="profile-info">
                <strong>Admin</strong>
                <span>Chủ nhà</span>
              </div>
            </div>
          </div>
        </header>

        {activeMenu === "Tổng quan" ? (
          <div className="dashboard">
            <section className="welcome-section">
              <div>
              <div className="welcome-kicker">TRUNG TÂM ĐIỀU HÀNH · CẬP NHẬT 5 PHÚT TRƯỚC</div>
              <h1>Xin chào Admin</h1>
              </div>

              <button className="primary-button" onClick={openRoomModal}> <Plus size={18} />
                Thêm phòng mới
              </button>
            </section>

            <section className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div className="stat-card" key={stat.title}>
                    <div className={`stat-icon ${stat.color}`}>
                      <Icon size={23} />
                    </div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                    <span>{stat.note}</span>
                  </div>
                );
              })}
            </section>

            <section className="content-grid">
              <div className="panel revenue-panel">
                <div className="panel-header">
                  <div>
                  <h3>Biểu đồ Thu & Chi 6 tháng</h3>
                  <p>Theo dõi dòng tiền phòng trọ</p>
                  </div>
                  <button className="filter-button" onClick={() => setNotice("Đang xem dữ liệu năm 2026")}>
                    <CalendarDays size={16} />
                    Năm 2026
                  </button>
                </div>

                <div className="revenue-total">
                  <h2>125.000.000đ</h2>
                  <span className="growth">
                    <ArrowUpRight size={16} /> 12,5%
                  </span>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueData} barGap={8}>
                      <CartesianGrid stroke="#26324a" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8a98b1', fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8a98b1', fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#20c997" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="expense" fill="#ef5a64" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel occupancy-panel">
                <div className="panel-header">
                  <div>
                    <h3>Việc cần xử lý ngay</h3>
                    <p>8 thao tác đang chờ</p>
                  </div>
                  <span className="urgent-badge">8 tiếp vụ</span>
                </div>

                <div className="urgent-list">
                  <button className="urgent-item"><span className="urgent-icon"><Wrench size={15} /></span><span><strong>8 phòng chưa chốt điện nước</strong><small>Hãy chốt chỉ số cuối tháng</small></span><b>Nhập ngay</b></button>
                  <button className="urgent-item"><span className="urgent-icon"><Wrench size={15} /></span><span><strong>Sửa chữa Phòng 104</strong><small>Sửa máy lạnh & vòi sen</small></span><b>Gọi thợ</b></button>
                  <button className="urgent-item"><span className="urgent-icon"><Wrench size={15} /></span><span><strong>Sửa chữa Phòng 304</strong><small>Thay mẫu bong tro điện</small></span><b>Gọi thợ</b></button>
                  <button className="urgent-item"><span className="urgent-icon"><Wrench size={15} /></span><span><strong>Sửa chữa Phòng 401</strong><small>Sửa chữa thiết bị</small></span><b>Gọi thợ</b></button>
                </div>
                <button className="view-all-alerts">Hệ thống đã ghi nhận · Xem tất cả</button>
              </div>
            </section>

            <section className="panel rooms-panel">
              <div className="panel-header">
                <div>
                  <h3>Danh sách phòng gần đây</h3>
                  <p>Thông tin các phòng trong hệ thống</p>
                </div>
                <button className="text-button" onClick={() => setActiveMenu("Quản lý phòng")}>
                  Xem tất cả
                  <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>TÊN PHÒNG</th>
                      <th>NGƯỜI THUÊ</th>
                      <th>GIÁ THUÊ</th>
                      <th>TRẠNG THÁI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayRooms.map((room) => (
                      <tr key={room.name}>
                        <td><strong>{room.name}</strong></td>
                        <td>{room.tenant}</td>
                        <td>{room.price}</td>
                        <td>
                          <span className={`status ${room.status === "Đang thuê" ? "occupied" : "vacant"}`}>
                            {room.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : activeMenu === "Quản lý phòng" ? (
          <div className="dashboard">
            <section className="welcome-section">
              <div>
                <h1>Danh sách phòng</h1>
                <p>Quản lý trạng thái, giá thuê và thông tin từng phòng.</p>
              </div>
              <div className="page-header-actions"><button className="secondary-button"><RotateCcw size={16} />Làm mới</button><button className="primary-button" onClick={openRoomModal}><Plus size={18} />Thêm phòng mới</button></div>
            </section>

            <section className="management-kpis">
              <div className="stat-card"><p>TỔNG CỘNG SUẤT</p><h2>{apiRooms.length || 15}</h2><Building2 size={20} /></div>
              <div className="stat-card"><p>ĐANG CHO THUÊ</p><h2>{apiRooms.filter((room) => room.status === "OCCUPIED").length || 6}</h2></div>
              <div className="stat-card"><p>PHÒNG CÒN TRỐNG</p><h2>{apiRooms.filter((room) => room.status === "VACANT").length || 6}</h2></div>
              <div className="stat-card"><p>ĐANG SỬA & BẢO TRÌ</p><h2>{apiRooms.filter((room) => room.status === "MAINTENANCE").length || 3}</h2></div>
            </section>

            <section className="management-toolbar">
              <div className="search-box"><Search size={16} /><input placeholder="Tìm số phòng, tên khách, số điện thoại..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} /></div>
              <div className="toolbar-filter"><button className="filter-chip active">Tất cả</button><button className="filter-chip">Tầng 1 (2)</button><button className="filter-chip">Tầng 2 (4)</button><button className="filter-chip">Tầng 3 (4)</button></div>
            </section>

            <section className="room-grid">
              {displayRooms.map((room, index) => (
                <article className="room-card" key={room.name || index}>
                  <div className="room-card-head"><div><strong>{room.name}</strong><br /><small>{index % 3 === 0 ? "Studio" : "Phòng Gác"} · Tầng {index % 4 + 1}</small></div><span className={`status-tag ${room.status === "Đang thuê" ? "occupied" : room.status === "Còn trống" ? "vacant" : "pending"}`}>{room.status}</span></div>
                  <div className="room-card-meta">
                    <div><span>Khách thuê:</span><b>{room.tenant}</b></div>
                    <div><span>Giá niêm yết:</span><b>{room.price}</b></div>
                  </div>
                  <div className="room-card-footer"><button>Chi tiết</button>{room.status === "Còn trống" ? <button className="primary">Thêm khách</button> : <button className="primary">Xem hợp đồng</button>}<button>{room.status === "Còn trống" ? "Báo trì" : "Báo cáo"}</button></div>
                </article>
              ))}
            </section>
          </div>
        ) : (
          <ManagementPages
            activeMenu={activeMenu}
            setNotice={setNotice}
            openAuth={() => setAuthOpen(true)}
          />
        )}
      </main>

      {authOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setAuthOpen(false)}>
          <form className="modal" onSubmit={handleAuth} onMouseDown={(event) => event.stopPropagation()}>
            <h2>{authMode === "login" ? "Đăng nhập" : "Đăng ký chủ nhà"}</h2>
            {authMode === "register" && <input required placeholder="Họ và tên" value={authForm.fullName} onChange={(event) => setAuthForm({ ...authForm, fullName: event.target.value })} />}
            <input required type="email" placeholder="Email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} />
            <input required type="password" minLength={8} placeholder="Mật khẩu" value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} />
            {authError && <p className="form-error">{authError}</p>}
            <button className="primary-button modal-submit" type="submit">{authMode === "login" ? "Đăng nhập" : "Đăng ký và đăng nhập"}</button>
            <button className="text-button modal-switch" type="button" onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(""); }}>
              {authMode === "login" ? "Chưa có tài khoản? Đăng ký" : "Đã có tài khoản? Đăng nhập"}
            </button>
          </form>
        </div>
      )}

      {roomOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setRoomOpen(false)}>
          <form className="modal" onSubmit={handleCreateRoom} onMouseDown={(event) => event.stopPropagation()}>
            <h2>Thêm phòng mới</h2>
            {properties.length === 0 ? (
              <p className="form-error">Chưa có khu trọ. Hãy tạo khu trọ trước.</p>
            ) : (
              <select required value={roomForm.propertyId} onChange={(event) => setRoomForm({ ...roomForm, propertyId: event.target.value })}>
                <option value="">Chọn khu trọ</option>
                {properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
              </select>
            )}
            <input required placeholder="Tên phòng" value={roomForm.roomName} onChange={(event) => setRoomForm({ ...roomForm, roomName: event.target.value })} />
            <input required type="number" min="0" placeholder="Giá thuê" value={roomForm.price} onChange={(event) => setRoomForm({ ...roomForm, price: event.target.value })} />
            <input type="number" min="0" placeholder="Diện tích (m²)" value={roomForm.area} onChange={(event) => setRoomForm({ ...roomForm, area: event.target.value })} />
            <textarea placeholder="Mô tả" value={roomForm.description} onChange={(event) => setRoomForm({ ...roomForm, description: event.target.value })} />
            {authError && <p className="form-error">{authError}</p>}
            {properties.length === 0 ? (
              <button className="primary-button modal-submit" type="button" onClick={() => setPropertyOpen(true)}>Tạo khu trọ</button>
            ) : (
              <button className="primary-button modal-submit" type="submit">Lưu phòng</button>
            )}
          </form>
        </div>
      )}

      {propertyOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setPropertyOpen(false)}>
          <form className="modal" onSubmit={handleCreateProperty} onMouseDown={(event) => event.stopPropagation()}>
            <h2>Thêm khu trọ</h2>
            <input required placeholder="Tên khu trọ" value={propertyForm.name} onChange={(event) => setPropertyForm({ ...propertyForm, name: event.target.value })} />
            <input required placeholder="Địa chỉ" value={propertyForm.address} onChange={(event) => setPropertyForm({ ...propertyForm, address: event.target.value })} />
            {authError && <p className="form-error">{authError}</p>}
            <button className="primary-button modal-submit" type="submit">Lưu khu trọ</button>
          </form>
        </div>
      )}

      {notice && <button className="toast" onClick={() => setNotice("")}>{notice}</button>}
    </div>
  );
}

export default App;