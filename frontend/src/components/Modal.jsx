export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="panel-head">
          <h2>{title}</h2>
          <button className="ghost" onClick={onClose}>关闭</button>
        </div>
        {children}
      </div>
    </div>
  );
}
