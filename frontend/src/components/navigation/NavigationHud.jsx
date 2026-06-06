export default function NavigationHud({
  isNavigating,
  navSteps,
  currentStepIndex,
  onPrevious,
  onNext,
  onStop,
}) {
  if (!isNavigating || navSteps.length === 0) return null;
  const currentStep = navSteps[currentStepIndex];

  return (
    <div className="nav-hud-overlay">
      <div className="nav-hud-header">
        <div style={{ fontSize: '40px', marginRight: '10px' }}>{currentStep.icon}</div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '22px', fontWeight: 'bold' }}>{currentStep.text}</span>
          <span style={{ fontSize: '14px', opacity: 0.9, marginTop: '4px' }}>
            Bước {currentStepIndex + 1} / {navSteps.length}
          </span>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button 
              disabled={currentStepIndex === 0} 
              onClick={onPrevious} 
              style={{ 
                flex: 1, 
                padding: '8px', 
                borderRadius: '8px',
                border: 'none',       /* Tắt viền đen */
                outline: 'none',      /* Tắt viền khi click */
                background: 'rgba(255, 255, 255, 0.25)', /* Nền kính mờ */
                color: 'white',       /* Chữ trắng */
                fontWeight: 'bold',
                cursor: currentStepIndex === 0 ? 'default' : 'pointer',
                opacity: currentStepIndex === 0 ? 0.5 : 1 /* Mờ đi nếu vô hiệu hóa */
              }}
            >
              « Trước
            </button>
            <button 
              disabled={currentStepIndex === navSteps.length - 1} 
              onClick={onNext} 
              style={{ 
                flex: 1, 
                padding: '8px', 
                borderRadius: '8px',
                border: 'none',       /* Tắt viền đen */
                outline: 'none',      /* Tắt viền khi click */
                background: 'rgba(255, 255, 255, 0.35)', /* Nền kính mờ sáng hơn 1 chút */
                color: 'white',
                fontWeight: 'bold',
                cursor: currentStepIndex === navSteps.length - 1 ? 'default' : 'pointer',
                opacity: currentStepIndex === navSteps.length - 1 ? 0.5 : 1
              }}
            >
              Tiếp »
            </button>
          </div>
        </div>
      </div>
      <button className="nav-hud-stop-btn" onClick={onStop}>✕ Thoát</button>
    </div>
  );
}