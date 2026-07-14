import React from 'react';
import { Home, Music, Disc, UploadCloud, PlusSquare } from 'lucide-react';

const Sidebar = ({ currentView, setCurrentView, role, onRefresh }) => {
  const handleHomeClick = (e, targetSection = null) => {
    e.preventDefault();
    if (currentView === 'home') {
      if (onRefresh) onRefresh();
      if (targetSection) {
        document.getElementById(targetSection)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      setCurrentView('home');
      if (targetSection) {
        // Wait for dashboard to mount before scrolling
        setTimeout(() => {
          document.getElementById(targetSection)?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-panel">
        <div className="sidebar-logo">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor">
            <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-.982-.336.076-.67-.135-.746-.47-.077-.337.135-.67.472-.747 3.852-.88 7.15-.51 9.822 1.127.296.18.388.564.205.865zm1.224-2.723c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.08-1.182-.413.125-.85-.107-.975-.52-.125-.413.107-.85.52-.975 3.67-1.114 8.24-.57 11.35 1.344.366.226.486.707.26 1.073zm.107-2.846C14.538 8.71 8.947 8.525 5.717 9.507c-.512.155-1.04-.133-1.197-.645-.156-.512.134-1.04.646-1.197 3.714-1.127 9.882-.916 13.882 1.46.46.273.61.87.337 1.33-.273.46-.87.61-1.33.337z"/>
          </svg>
          <span>Spotify</span>
        </div>
        <nav className="sidebar-nav">
          <a
            href="#"
            className={`sidebar-link ${currentView === 'home' ? 'active' : ''}`}
            onClick={(e) => handleHomeClick(e)}
          >
            <Home />
            <span>Home</span>
          </a>
          
          {role === 'user' ? (
            <>
              <a
                href="#"
                className="sidebar-link"
                onClick={(e) => handleHomeClick(e, 'songs-section')}
              >
                <Music />
                <span>All Songs</span>
              </a>
              <a
                href="#"
                className="sidebar-link"
                onClick={(e) => handleHomeClick(e, 'albums-section')}
              >
                <Disc />
                <span>All Albums</span>
              </a>
            </>
          ) : (
            <>
              <div className="sidebar-divider" />
              <div style={{ fontSize: '11px', color: 'var(--text-subdued)', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '1px' }}>
                Artist Tools
              </div>
              <a
                href="#"
                className={`sidebar-link ${currentView === 'upload' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentView('upload'); }}
              >
                <UploadCloud />
                <span>Upload Music</span>
              </a>
              <a
                href="#"
                className={`sidebar-link ${currentView === 'create-album' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); setCurrentView('create-album'); }}
              >
                <PlusSquare />
                <span>Create Album</span>
              </a>
            </>
          )}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
