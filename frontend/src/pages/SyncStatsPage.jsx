import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { api } from "../lib/api";

export default function SyncStatsPage() {
  const sources = ["MySQL", "PostgreSQL", "SQLServer"];
  const [selected, setSelected] = useState(new Set(sources));
  const [summary, setSummary] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    params.append("days", "7");
    [...selected].forEach((db) => params.append("dbs", db));
    api.get(`/stats/sync-summary?${params.toString()}`).then((res) => setSummary(res.data));
  }, [selected]);

  const daily = summary?.daily_stats || [];
  const pieData = useMemo(() => {
    const found = daily.find((item) => item.date === selectedDate);
    if (!found) return [];
    return [
      { name: "同步成功", value: found.total_operations - found.conflicts, fill: "#176b87" },
      { name: "已解决冲突", value: found.resolved_conflicts, fill: "#64ccc5" },
      { name: "未解决冲突", value: found.unresolved_conflicts, fill: "#b80000" }
    ];
  }, [daily, selectedDate]);

  const errors = (summary?.error_summary_by_table || []).map((item) => ({
    name: item.table_name,
    value: item.conflict_count + item.failure_count
  }));

  return (
    <div className="stack">
      <div className="chips">
        {sources.map((db) => (
          <button key={db} className={`chip ${selected.has(db) ? "on" : ""}`} onClick={() => {
            setSelected((prev) => {
              const next = new Set(prev);
              next.has(db) ? next.delete(db) : next.add(db);
              return next;
            });
          }}>{db}</button>
        ))}
      </div>
      <div className="charts-two">
        <section className="panel chart-panel">
          <div className="panel-head">
            <h2>{selectedDate ? `${selectedDate} 详情` : "每日同步趋势"}</h2>
            {selectedDate && <button className="ghost" onClick={() => setSelectedDate("")}>返回</button>}
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={320}>
              {selectedDate ? (
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={110}>
                    {pieData.map((item) => <Cell key={item.name} fill={item.fill} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              ) : (
                <BarChart data={daily}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total_operations" fill="#176b87" onClick={(value) => setSelectedDate(value.date)} />
                  <Bar dataKey="conflicts" fill="#b80000" onClick={(value) => setSelectedDate(value.date)} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel chart-panel">
          <div className="panel-head"><h2>错误分布</h2></div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={errors} dataKey="value" nameKey="name" outerRadius={110}>
                  {errors.map((item, index) => <Cell key={item.name} fill={["#176b87", "#64ccc5", "#04364a", "#dafffb", "#b80000"][index % 5]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
