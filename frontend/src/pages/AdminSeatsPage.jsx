import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function AdminSeatsPage() {
  const [form, setForm] = useState({ floor: 1, prefix: "F", quantity: 10, startNum: 1 });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api.get("/seats/stats", { params: { floor: form.floor } })
      .then((res) => setForm((prev) => ({ ...prev, startNum: res.data.max_seat_num + 1 })))
      .catch(() => {});
  }, [form.floor]);

  return (
    <section className="panel narrow">
      <h2>批量创建座位</h2>
      <div className="form-grid">
        <label>楼层<input type="number" min="1" max="7" value={form.floor} onChange={(e) => setForm((prev) => ({ ...prev, floor: Number(e.target.value) }))} /></label>
        <label>前缀<input value={form.prefix} onChange={(e) => setForm((prev) => ({ ...prev, prefix: e.target.value }))} /></label>
        <label>数量<input type="number" min="1" value={form.quantity} onChange={(e) => setForm((prev) => ({ ...prev, quantity: Number(e.target.value) }))} /></label>
        <label>起始编号<input type="number" min="1" value={form.startNum} onChange={(e) => setForm((prev) => ({ ...prev, startNum: Number(e.target.value) }))} /></label>
      </div>
      <div className="hint-box">
        将创建 {form.quantity} 个座位：{form.prefix}{form.floor}-{String(form.startNum).padStart(3, "0")} 到 {form.prefix}{form.floor}-{String(form.startNum + form.quantity - 1).padStart(3, "0")}
      </div>
      <button className="primary full" disabled={loading} onClick={async () => {
        setLoading(true);
        const results = await Promise.allSettled(Array.from({ length: form.quantity }, (_, index) =>
          api.post("/seats/", {
            floor: form.floor,
            code: `${form.prefix}${form.floor}-${String(form.startNum + index).padStart(3, "0")}`
          })
        ));
        const success = results.filter((item) => item.status === "fulfilled").length;
        setNotice(`成功创建 ${success} 个座位，失败 ${results.length - success} 个。`);
        setLoading(false);
      }}>
        {loading ? "处理中..." : "立即创建"}
      </button>
      {notice && <div className="notice">{notice}</div>}
    </section>
  );
}
