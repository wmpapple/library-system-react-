import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function BorrowPage() {
  const [records, setRecords] = useState([]);
  const [books, setBooks] = useState([]);
  const [tab, setTab] = useState("current");
  const [historyTab, setHistoryTab] = useState("all");
  const [onlyUnpaid, setOnlyUnpaid] = useState(false);

  async function refresh() {
    const [recordRes, bookRes] = await Promise.all([api.get("/borrow/me"), api.get("/books")]);
    const sorted = [...recordRes.data].sort((a, b) => new Date(b.borrowed_at) - new Date(a.borrowed_at));
    setRecords(sorted.map((item, index) => ({ ...item, displayId: index + 1 })));
    setBooks(bookRes.data);
  }

  useEffect(() => { refresh(); }, []);

  const titleOf = (id) => books.find((book) => book.id === id)?.title || `图书 ${id}`;
  const isOverdue = (item) => item.status === "overdue";
  const wasLate = (item) => item.returned_at && new Date(item.returned_at) > new Date(item.due_at);
  const current = records.filter((item) => !item.returned_at && !isOverdue(item));
  const overdue = records.filter((item) => isOverdue(item));
  const history = records.filter((item) => item.returned_at);
  const shown = tab === "current" ? current : tab === "overdue" ? overdue : history.filter((item) => {
    if (historyTab === "normal") return !wasLate(item);
    if (historyTab === "overdue") return onlyUnpaid ? wasLate(item) && item.fine && !item.fine.paid && item.fine.amount > 0 : wasLate(item);
    return true;
  });

  return (
    <div className="stack">
      <div className="segmented inline">
        <button className={tab === "current" ? "active" : ""} onClick={() => setTab("current")}>当前借阅</button>
        <button className={tab === "overdue" ? "active" : ""} onClick={() => setTab("overdue")}>逾期未还</button>
        <button className={tab === "history" ? "active" : ""} onClick={() => setTab("history")}>历史记录</button>
      </div>
      {tab === "history" && (
        <div className="toolbar">
          <div className="segmented inline secondary">
            <button className={historyTab === "all" ? "active" : ""} onClick={() => setHistoryTab("all")}>全部</button>
            <button className={historyTab === "normal" ? "active" : ""} onClick={() => setHistoryTab("normal")}>正常归还</button>
            <button className={historyTab === "overdue" ? "active" : ""} onClick={() => setHistoryTab("overdue")}>逾期归还</button>
          </div>
          {historyTab === "overdue" && <button className={`ghost ${onlyUnpaid ? "active-filter" : ""}`} onClick={() => setOnlyUnpaid((value) => !value)}>{onlyUnpaid ? "查看全部逾期" : "只看未支付罚金"}</button>}
        </div>
      )}
      <div className="card-grid">
        {shown.map((record) => (
          <article key={record.id} className={`borrow-card ${isOverdue(record) ? "danger-border" : ""}`}>
            <div className="meta">
              <span>记录 #{record.displayId}</span>
              <span>{new Date(record.borrowed_at).toLocaleString()}</span>
            </div>
            <h3>{titleOf(record.book_id)}</h3>
            <p>{record.returned_at ? `归还时间：${new Date(record.returned_at).toLocaleString()}` : `应还时间：${new Date(record.due_at).toLocaleString()}`}</p>
            {record.fine?.amount > 0 && <p className="danger-text">罚金：{record.fine.amount} 元 {record.fine.paid ? "(已支付)" : "(未支付)"}</p>}
            <div className="actions">
              {!record.returned_at && <button className="primary" onClick={async () => { await api.post(`/borrow/return/${record.id}`, {}); refresh(); }}>归还</button>}
              {record.returned_at && record.fine && !record.fine.paid && <button className="ghost" onClick={async () => { await api.patch(`/borrow/fines/${record.fine.id}`, { paid: true }); refresh(); }}>支付罚金</button>}
            </div>
          </article>
        ))}
      </div>
      {shown.length === 0 && <div className="empty">暂无对应借阅记录。</div>}
    </div>
  );
}
