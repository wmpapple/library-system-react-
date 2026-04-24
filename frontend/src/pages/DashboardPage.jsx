import { useEffect, useState } from "react";
import { parseUser } from "../lib/auth";
import { api } from "../lib/api";

export default function DashboardPage() {
  const user = parseUser();
  const [tab, setTab] = useState("personal");
  const [personal, setPersonal] = useState(null);
  const [system, setSystem] = useState(null);

  useEffect(() => {
    api.get("/dashboard/").then((res) => setPersonal(res.data)).catch(() => setPersonal({ summary: {}, popular_books: [] }));
  }, []);

  useEffect(() => {
    if (user?.role === "admin" && tab === "system" && !system) {
      api.get("/dashboard/system").then((res) => setSystem(res.data)).catch(() => setSystem({}));
    }
  }, [system, tab, user]);

  const summary = personal?.summary || {};
  const cards = tab === "system" && user?.role === "admin"
    ? [
        ["图书种类", system?.total_book_titles],
        ["图书总册数", system?.total_book_copies],
        ["当前借出", system?.total_borrowed_books],
        ["历史逾期", system?.historical_overdue_count],
        ["活跃座位预约", system?.active_seat_reservations]
      ]
    : [
        ["馆藏图书", summary.total_books],
        ["当前借出", summary.borrowed_books],
        ["活跃预约", summary.active_reservations],
        ["历史逾期", summary.historical_overdue_records]
      ];

  return (
    <div className="stack">
      {user?.role === "admin" && (
        <div className="segmented inline">
          <button className={tab === "personal" ? "active" : ""} onClick={() => setTab("personal")}>个人概览</button>
          <button className={tab === "system" ? "active" : ""} onClick={() => setTab("system")}>系统概览</button>
        </div>
      )}
      <div className="stats-grid">
        {cards.map(([label, value]) => (
          <div key={label} className="stat-card">
            <span>{label}</span>
            <strong>{value ?? "-"}</strong>
          </div>
        ))}
      </div>
      <section className="panel">
        <div className="panel-head"><h2>热门借阅榜单</h2></div>
        <div className="list">
          {(personal?.popular_books || []).map((book, index) => (
            <div key={book.book_id} className="list-row">
              <span className="rank">{index + 1}</span>
              <span>{book.title}</span>
              <span>{book.borrow_count} 次</span>
            </div>
          ))}
          {!personal && <div className="empty">加载中...</div>}
        </div>
      </section>
    </div>
  );
}
