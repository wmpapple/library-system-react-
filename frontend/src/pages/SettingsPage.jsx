import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function SettingsPage() {
  const [value, setValue] = useState(20);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api.get("/settings").then((res) => {
      const target = res.data.find((item) => item.key === "overdue_reservation_check_interval");
      if (target) setValue(Number(target.value));
    });
  }, []);

  return (
    <section className="panel narrow">
      <h2>系统设置</h2>
      <label>逾期预约检查间隔（秒）
        <input type="number" min="1" value={value} onChange={(e) => setValue(Number(e.target.value))} />
      </label>
      <p className="muted">设置后台自动检查和释放过期座位预约的频率。</p>
      <button className="primary full" onClick={async () => {
        await api.put("/settings/overdue_reservation_check_interval", { value: String(value) });
        setNotice("设置已保存。");
      }}>保存设置</button>
      {notice && <div className="notice">{notice}</div>}
    </section>
  );
}
