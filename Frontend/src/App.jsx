import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Auth from './pages/Auth';
import Sidebar from './components/Sidebar';
import Player from './components/Player';
import UserDashboard from './pages/UserDashboard';
import ArtistDashboard from './pages/ArtistDashboard';
import AlbumDetail from './pages/AlbumDetail';

function App() {
  const { user, logout } = useAuth();
  
  // Navigation states: 'home', 'upload', 'create-album', 'album-detail'
  const [currentView, setCurrentView] = useState('home');
  const [selectedAlbumId, setSelectedAlbumId] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Audio Playback states
  const [currentTrack, setCurrentTrack] = useState(null);
  const [playlist, setPlaylist] = useState([]);

  // Auto-route artist default view to 'upload' if they are on 'home'
  useEffect(() => {
    if (user && user.role === 'artist' && currentView === 'home') {
      setCurrentView('upload');
    } else if (user && user.role === 'user' && currentView === 'upload') {
      setCurrentView('home');
    }
  }, [user, currentView]);

  if (!user) {
    return <Auth />;
  }

  // Audio Player Event Handlers
  const handlePlayTrack = (track, trackList = []) => {
    setCurrentTrack(track);
    setPlaylist(trackList);
  };

  const handleNext = () => {
    if (playlist.length <= 1 || !currentTrack) return;
    const currentIndex = playlist.findIndex(track => track._id === currentTrack._id);
    if (currentIndex !== -1 && currentIndex < playlist.length - 1) {
      setCurrentTrack(playlist[currentIndex + 1]);
    } else {
      // Loop back to first song
      setCurrentTrack(playlist[0]);
    }
  };

  const handlePrev = () => {
    if (playlist.length <= 1 || !currentTrack) return;
    const currentIndex = playlist.findIndex(track => track._id === currentTrack._id);
    if (currentIndex > 0) {
      setCurrentTrack(playlist[currentIndex - 1]);
    } else {
      // Wrap to last song
      setCurrentTrack(playlist[playlist.length - 1]);
    }
  };

  const handleViewAlbum = (albumId) => {
    setSelectedAlbumId(albumId);
    setCurrentView('album-detail');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedAlbumId(null);
  };

  return (
    <div className="app-container">
      {/* Sidebar Panel */}
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        role={user.role} 
        onRefresh={() => setRefreshTrigger(prev => prev + 1)}
      />

      {/* Main Panel Content */}
      <main className="main-content">
        {/* Navigation / Header Bar */}
        <header className="navbar">
          <div className="user-profile">
            <span style={{ fontWeight: 600 }}>Welcome, {user.username}</span>
            <span className="user-role-badge">{user.role}</span>
          </div>
          <button className="logout-btn" onClick={logout}>
            Log Out
          </button>
        </header>

        {/* User Content */}
        {user.role === 'user' && currentView === 'home' && (
          <UserDashboard 
            onPlayTrack={handlePlayTrack} 
            onViewAlbum={handleViewAlbum} 
            refreshTrigger={refreshTrigger}
          />
        )}
        
        {user.role === 'user' && currentView === 'album-detail' && (
          <AlbumDetail 
            albumId={selectedAlbumId} 
            onBack={handleBackToHome} 
            onPlayTrack={handlePlayTrack} 
          />
        )}

        {/* Artist Content */}
        {user.role === 'artist' && (currentView === 'upload' || currentView === 'create-album' || currentView === 'home') && (
          <ArtistDashboard 
            activeSection={currentView === 'home' ? 'upload' : currentView} 
          />
        )}
      </main>

      {/* Persistent Audio Player */}
      <Player 
        currentTrack={currentTrack} 
        onNext={handleNext} 
        onPrev={handlePrev} 
      />
    </div>
  );
}

export default App;
