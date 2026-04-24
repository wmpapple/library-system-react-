import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    adminToken: "",
    dbKey: "MySQL"
  });

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  async function submit() {
    if (!form.username || form.username.length < 3) return alert("用户名至少 3 位。");
    if (!form.password || form.password.length < 4) return alert("密码至少 4 位。");
    if (!isLogin) {
      if (form.password !== form.confirmPassword) return alert("两次密码不一致。");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return alert("请输入有效邮箱。");
      if (role === "admin" && !form.adminToken) return alert("管理员注册需要 token。");
    }
    setLoading(true);
    try {
      if (isLogin) {
        const login = await api.post("/user/login", {
          username: form.username,
          password: form.password,
          db_key: form.dbKey
        });
        sessionStorage.setItem("token", login.data.access_token);
        const me = await api.get("/users/me");
        sessionStorage.setItem("user", JSON.stringify(me.data));
        navigate("/dashboard", { replace: true });
      } else {
        await api.post("/user/register", {
          username: form.username,
          password: form.password,
          email: form.email,
          role,
          admin_token: role === "admin" ? form.adminToken : null
        });
        alert("注册成功，请登录。");
        setIsLogin(true);
      }
    } catch (error) {
      alert(error.response?.data?.detail || "请求失败。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="hero-panel">
          <div className="hero-badge">CSU Database Project</div>
          <h1>图书馆管理系统</h1>
          <p>使用 React + Vite 重建前端，保留原有接口契约与业务页面。</p>
        </div>
        <div className="form-panel">
          <div className="segmented">
            <button className={isLogin ? "active" : ""} onClick={() => setIsLogin(true)}>登录</button>
            <button className={!isLogin ? "active" : ""} onClick={() => setIsLogin(false)}>注册</button>
          </div>
          {!isLogin && (
            <div className="segmented secondary">
              <button className={role === "student" ? "active" : ""} onClick={() => setRole("student")}>学生</button>
              <button className={role === "admin" ? "active" : ""} onClick={() => setRole("admin")}>管理员</button>
            </div>
          )}
          <label>用户名<input value={form.username} onChange={(e) => update("username", e.target.value)} /></label>
          <label>密码<input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} /></label>
          {!isLogin && (
            <>
              <label>确认密码<input type="password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} /></label>
              <label>邮箱<input value={form.email} onChange={(e) => update("email", e.target.value)} /></label>
              {role === "admin" && <label>管理员 Token<input type="password" value={form.adminToken} onChange={(e) => update("adminToken", e.target.value)} /></label>}
            </>
          )}
          {isLogin && (
            <div>
              <div className="field-caption">登录数据库</div>
              <div className="segmented secondary">
                {["MySQL", "PostgreSQL", "SQLServer"].map((db) => (
                  <button key={db} className={form.dbKey === db ? "active" : ""} onClick={() => update("dbKey", db)}>{db}</button>
                ))}
              </div>
            </div>
          )}
          <button className="primary full" onClick={submit} disabled={loading}>
            {loading ? "处理中..." : isLogin ? "立即登录" : "创建账号"}
          </button>
        </div>
      </div>
    </div>
  );
}
