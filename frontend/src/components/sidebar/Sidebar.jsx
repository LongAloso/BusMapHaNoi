import DirectionsTab from './DirectionsTab.jsx';
import RouteSearchTab from './RouteSearchTab.jsx';

export default function Sidebar({
  activeTab,
  setActiveTab,
  directionsProps,
  routeSearchProps,
  hidden = false,
}) {
  if (hidden) return null;

  return (
    <div className="glass-panel main-panel" style={{ display: 'flex' }}>
      <div className="modern-tabs">
        <button className={activeTab === 'directions' ? 'active' : ''} onClick={() => setActiveTab('directions')}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
            <line x1="8" y1="2" x2="8" y2="18"></line>
            <line x1="16" y1="6" x2="16" y2="22"></line>
          </svg>
          TÌM ĐƯỜNG
        </button>
        <button className={activeTab === 'routeSearch' ? 'active' : ''} onClick={() => setActiveTab('routeSearch')}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          TRA CỨU
        </button>
      </div>  

      <div className="panel-content scroll-area">
        {activeTab === 'directions' ? <DirectionsTab {...directionsProps} /> : <RouteSearchTab {...routeSearchProps} />}
      </div>
    </div>
  );
}
