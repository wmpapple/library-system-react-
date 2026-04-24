import { useEffect, useState } from "react";
import SyncLogRow from "../components/SyncLogRow";
import { api } from "../lib/api";

export default function SyncLogsPage() {
  const sources = ["MySQL", "PostgreSQL", "SQLServer"];
  const [logs, setLogs] = useState([]);
  const [selected, setSelected] = useState(new Set(sources));
  const [expanded, setExpanded] = useState(new Set());
  const [details, setDetails] = useState({});

  const fetchLogs = () => api.get("/sync/logs").then((res) => setLogs(res.data));
  useEffect(() => { fetchLogs(); }, []);
  const shown = logs.filter((log) => selected.has(log.source_db));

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
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th></th><th>源数据库</th><th>表</th><th>记录 ID</th><th>状态</th><th>时间</th></tr>
            </thead>
            <tbody>
              {shown.map((log) => (
                <SyncLogRow
                  key={log.key}
                  log={log}
                  expanded={expanded}
                  setExpanded={setExpanded}
                  details={details}
                  setDetails={setDetails}
                  refresh={fetchLogs}
                />
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <div className="empty">没有符合条件的同步日志。</div>}
        </div>
      </section>
    </div>
  );
}
