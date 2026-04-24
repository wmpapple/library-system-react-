import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../lib/api";

export default function ConflictResolutionPage() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [details, setDetails] = useState(null);

  useEffect(() => {
    try {
      const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
      setEmail(payload.sub || "");
    } catch {
      setError("无效的验证链接。");
    }
  }, [token]);

  const diffKeys = useMemo(() => {
    if (!details) return new Set();
    const versions = Object.values(details.conflicting_data);
    const keys = new Set(versions.flatMap((item) => Object.keys(item)));
    const diff = new Set();
    keys.forEach((key) => {
      const values = new Set(versions.map((item) => JSON.stringify(item[key])));
      if (values.size > 1) diff.add(key);
    });
    return diff;
  }, [details]);

  return (
    <div className="login-page conflict-page">
      <div className="panel wide">
        {!details ? (
          <div className="stack">
            <h2>Conflict Verification</h2>
            <p>{email ? `请输入 ${email} 的密码以查看冲突详情。` : "请输入管理员密码以查看冲突详情。"}</p>
            <label>密码<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            {error && <div className="error-box">{error}</div>}
            <button className="primary full" onClick={async () => {
              try {
                const res = await api.post("/conflicts/verify-access", { token, password });
                setDetails(res.data);
              } catch (err) {
                setError(err.response?.data?.detail || "验证失败。");
              }
            }}>查看冲突</button>
          </div>
        ) : (
          <div className="stack">
            <h2>Conflict Details #{details.id}</h2>
            <div className="conflict-box">
              {Object.entries(details.conflicting_data).map(([db, data]) => (
                <div key={db} className="json-panel">
                  <h3>{db}</h3>
                  <div className="json-list">
                    {Object.entries(data).map(([key, value]) => (
                      <div key={key} className={diffKeys.has(key) ? "diff-line" : ""}>
                        <strong>{key}</strong>: {JSON.stringify(value)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="muted">请在管理员后台的数据同步页面完成最终冲突解决。</p>
          </div>
        )}
      </div>
    </div>
  );
}
