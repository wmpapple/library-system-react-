import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { clearSession, parseUser } from "../lib/auth";
import { api } from "../lib/api";

export default function Shell() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(parseUser());
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          clearSession();
          navigate("/login", { replace: true });
        }
        return Promise.reject(error);
      }
    );
    return () => api.interceptors.response.eject(interceptor);
  }, [navigate]);

  useEffect(() => {
    const current = parseUser();
    if (!current) {
      navigate("/login", { replace: true });
      return;
    }
    setUser(current);
    setMobileOpen(false);
  }, [location.pathname, navigate]);

  if (!user) return null;

  const items = [
    { to: "/dashboard", label: "仪表盘", icon: "▣" },
    { to: "/books", label: "图书查询", icon: "📚" },
    { to: "/borrow", label: "我的借阅", icon: "🧾" },
    { to: "/seats", label: "座位预约", icon: "💺" },
    ...(user.role === "admin"
      ? [
          { to: "/admin/seats", label: "座位管理", icon: "🛠" },
          { to: "/admin/data-sync", label: "数据同步", icon: "🔁" },
          { to: "/admin/sync-stats", label: "同步报表", icon: "📊" },
          { to: "/admin/settings", label: "系统设置", icon: "⚙" }
        ]
      : [])
  ];
  const current = items.find((item) => item.to === location.pathname);

  return (
    <div className={`shell ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="backdrop" onClick={() => setMobileOpen(false)} />
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">L</div>
          <div className="brand-copy">
            <strong>Library</strong>
            <span>Management System</span>
          </div>
        </div>
        <nav className="nav">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="ghost small" onClick={() => setCollapsed((value) => !value)}>
          {collapsed ? "展开" : "收起"}
        </button>
      </aside>
      <section className="content-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button className="ghost mobile-only" onClick={() => setMobileOpen(true)}>菜单</button>
            <div>
              <div className="eyebrow">{current?.icon || "•"} 当前页面</div>
              <h1>{current?.label || "Library Management System"}</h1>
            </div>
          </div>
          <div className="user-chip">
            <div>
              <strong>{user.username}</strong>
              <span>{user.role === "admin" ? "管理员" : "学生"}</span>
            </div>
            <button
              className="ghost"
              onClick={() => {
                clearSession();
                navigate("/login", { replace: true });
              }}
            >
              退出
            </button>
          </div>
        </header>
        <main className="page-wrap">
          <Outlet />
        </main>
      </section>
    </div>
  );
}
