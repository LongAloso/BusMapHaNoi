export default function LoadingScreen({ text = 'Đang tải hệ thống...' }) {
  return (
    <div className="modern-loading">
      <div className="spinner"></div>
      {text}
    </div>
  );
}
