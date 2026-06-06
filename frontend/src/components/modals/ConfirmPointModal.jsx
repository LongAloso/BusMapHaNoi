export default function ConfirmPointModal({ pendingPoint, onCancel, onConfirm }) {
  if (!pendingPoint) return null;
  return (
    <div className="modern-overlay" onClick={onCancel}>
      <div className="modern-dialog" onClick={(e) => e.stopPropagation()}>
        <h3>Xác nhận điểm</h3>
        <p>Chọn vị trí này làm <b>Điểm {pendingPoint.mode}</b>?</p>
        <div className="actions">
          <button className="btn-cancel" onClick={onCancel}>Hủy</button>
          <button className="btn-confirm" onClick={onConfirm}>Xác nhận</button>
        </div>
      </div>
    </div>
  );
}
