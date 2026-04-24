import { api } from "../lib/api";

function groupStatus(replicas) {
  const statuses = new Set((replicas || []).map((item) => item.status));
  if (statuses.has("failed")) return "部分失败";
  if (statuses.has("unresolved") || statuses.has("conflict")) return "存在冲突";
  if (statuses.has("resolved")) return "冲突已解决";
  return "全部同步";
}

export default function SyncLogRow({ log, expanded, setExpanded, details, setDetails, refresh }) {
  const open = expanded.has(log.key);

  return (
    <>
      <tr
        onClick={() => {
          setExpanded((prev) => {
            const next = new Set(prev);
            next.has(log.key) ? next.delete(log.key) : next.add(log.key);
            return next;
          });
        }}
      >
        <td>{open ? "▾" : "▸"}</td>
        <td>{log.source_db}</td>
        <td>{log.table_name}</td>
        <td>#{log.record_id}</td>
        <td>{groupStatus(log.replicas)}</td>
        <td>{new Date(log.logged_at).toLocaleString()}</td>
      </tr>
      {open && (
        <tr>
          <td colSpan="6">
            <div className="detail-card">
              {log.replicas.map((replica) => (
                <div key={replica.target_db} className="replica-row">
                  <div><strong>{replica.target_db}</strong></div>
                  <div>{replica.status}</div>
                  <div className="actions">
                    {replica.conflict_id && replica.status !== "resolved" ? (
                      <button
                        className="ghost"
                        onClick={async (event) => {
                          event.stopPropagation();
                          if (details[replica.conflict_id]) {
                            setDetails((prev) => ({ ...prev, [replica.conflict_id]: null }));
                            return;
                          }
                          const response = await api.get(`/conflicts/${replica.conflict_id}`);
                          setDetails((prev) => ({ ...prev, [replica.conflict_id]: response.data }));
                        }}
                      >
                        查看冲突
                      </button>
                    ) : (
                      <span>{replica.details || "-"}</span>
                    )}
                  </div>
                  {details[replica.conflict_id] && (
                    <div className="conflict-box">
                      {Object.entries(details[replica.conflict_id].conflicting_data).map(([db, data]) => (
                        <div key={db} className="json-panel">
                          <h4>{db}</h4>
                          <pre>{JSON.stringify(data, null, 2)}</pre>
                          <button
                            className="primary"
                            onClick={async () => {
                              await api.post(`/conflicts/${replica.conflict_id}/resolve`, {
                                resolution_db_key: db,
                                source_db: log.source_db
                              });
                              refresh();
                              setDetails((prev) => ({ ...prev, [replica.conflict_id]: null }));
                            }}
                          >
                            保留该版本
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
