import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function SeatsPage() {
  const [seats, setSeats] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [mine, setMine] = useState(null);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState("seats");
  const [floor, setFloor] = useState(1);
  const [seatFilter, setSeatFilter] = useState("all");
  const [historyFilter, setHistoryFilter] = useState("all");

  const fetchSeats = () => api.get("/seats").then((res) => setSeats(res.data));
  const fetchMine = () => api.get("/seats/reservations/me").then((res) => setMine(res.data)).catch(() => setMine(null));

  useEffect(() => {
    Promise.all([api.get("/users/me"), fetchSeats(), fetchMine()]).then(([me]) => setCurrentUser(me.data));
  }, []);

  useEffect(() => {
    if (tab === "history") {
      api.get("/seats/reservations/history").then((res) => setHistory(res.data));
    }
  }, [tab]);

  const info = (seatId) => seats.find((seat) => seat.id === seatId) || {};
  const shownSeats = seats.filter((seat) => seat.floor === floor && (seatFilter === "all" || seat.status === "available"));
  const shownHistory = history.filter((item) => historyFilter === "all" || (historyFilter === "normal" ? item.status !== "expired" : item.status === "expired"));

  return (
    <div className="stack">
      <div className="segmented inline">
        <button className={tab === "current" ? "active" : ""} onClick={() => setTab("current")}>当前预约</button>
        <button className={tab === "seats" ? "active" : ""} onClick={() => setTab("seats")}>座位预约</button>
        <button className={tab === "history" ? "active" : ""} onClick={() => setTab("history")}>历史预约</button>
      </div>
      {tab === "current" && (
        mine ? (
          <section className="panel narrow">
            <h2>我的预约</h2>
            <p>楼层：{info(mine.seat_id).floor} 层</p>
            <p>座位：{info(mine.seat_id).code}</p>
            <p>预约时间：{new Date(mine.reserved_at).toLocaleString()}</p>
            <p>过期时间：{new Date(mine.expires_at).toLocaleString()}</p>
            <button className="primary full" onClick={async () => {
              await api.post(`/seats/reservations/${mine.id}/cancel`);
              setMine(null);
              fetchSeats();
            }}>取消预约</button>
          </section>
        ) : <div className="empty">当前没有有效预约。</div>
      )}
      {tab === "seats" && (
        <>
          <div className="toolbar">
            <div className="segmented inline secondary">
              {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                <button key={item} className={floor === item ? "active" : ""} onClick={() => setFloor(item)}>{item} 层</button>
              ))}
            </div>
            <div className="segmented inline secondary">
              <button className={seatFilter === "all" ? "active" : ""} onClick={() => setSeatFilter("all")}>全部</button>
              <button className={seatFilter === "available" ? "active" : ""} onClick={() => setSeatFilter("available")}>空闲</button>
            </div>
          </div>
          <div className="seat-grid">
            {shownSeats.map((seat) => (
              <button
                key={seat.id}
                className={`seat ${seat.status}`}
                onClick={async () => {
                  if (seat.status !== "available") return alert(`座位 ${seat.code} 已被占用。`);
                  const expires = new Date();
                  expires.setMinutes(expires.getMinutes() + 1);
                  await api.post("/seats/reservations", {
                    seat_id: seat.id,
                    user_id: currentUser.id,
                    expires_at: expires.toISOString()
                  });
                  await Promise.all([fetchMine(), fetchSeats()]);
                  setTab("current");
                }}
              >
                <span>💺</span>
                <span>{seat.code}</span>
              </button>
            ))}
          </div>
          {shownSeats.length === 0 && <div className="empty">当前楼层没有可显示的座位。</div>}
        </>
      )}
      {tab === "history" && (
        <>
          <div className="toolbar right">
            <div className="segmented inline secondary">
              <button className={historyFilter === "all" ? "active" : ""} onClick={() => setHistoryFilter("all")}>全部</button>
              <button className={historyFilter === "normal" ? "active" : ""} onClick={() => setHistoryFilter("normal")}>正常情况</button>
              <button className={historyFilter === "defaulted" ? "active" : ""} onClick={() => setHistoryFilter("defaulted")}>违约情况</button>
            </div>
          </div>
          <div className="card-grid">
            {shownHistory.map((item) => (
              <article key={item.id} className="borrow-card">
                <h3>{info(item.seat_id).code} / {info(item.seat_id).floor} 层</h3>
                <p>开始：{new Date(item.reserved_at).toLocaleString()}</p>
                <p>结束：{new Date(item.cancelled_at || item.expires_at).toLocaleString()}</p>
                <p>状态：{item.status}</p>
              </article>
            ))}
          </div>
          {shownHistory.length === 0 && <div className="empty">暂无历史座位预约记录。</div>}
        </>
      )}
    </div>
  );
}
