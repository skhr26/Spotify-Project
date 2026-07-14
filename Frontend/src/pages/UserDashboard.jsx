import React, { useState, useEffect } from 'react';
import { Play, Disc, Music } from 'lucide-react';
import { API_BASE_URL } from '../config';

const UserDashboard = ({ onPlayTrack, onViewAlbum, refreshTrigger }) => {
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch songs
        const songsResponse = await fetch(`${API_BASE_URL}/api/music/`, {
          credentials: 'include'
        });
        const songsData = await songsResponse.json();
        
        if (songsResponse.ok) {
          setSongs(songsData.musics || []);
        } else {
          console.warn("Could not fetch songs:", songsData.message);
        }

        // Fetch albums
        const albumsResponse = await fetch(`${API_BASE_URL}/api/music/album`, {
          credentials: 'include'
        });
        const albumsData = await albumsResponse.json();
        
        if (albumsResponse.ok) {
          setAlbums(albumsData.albums || []);
        } else {
          console.warn("Could not fetch albums:", albumsData.message);
        }
      } catch (err) {
        console.error("Dashboard fetching error:", err);
        setError("Unable to connect to the backend server. Please verify the backend is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [refreshTrigger]);

  // Simple greeting based on hour of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <span className="spinner" />
      </div>
    );
  }

  return (
    <div className="content-body">
      <h1 style={{ textAlign: 'left', fontSize: '32px', margin: '0 0 24px 0', fontWeight: 'bold' }}>
        {getGreeting()}
      </h1>

      {error && (
        <div style={{ color: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '16px', borderRadius: '8px', marginBottom: '24px', textAlign: 'left', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          {error}
        </div>
      )}

      {/* Songs Section */}
      <div id="songs-section" className="section-container" style={{ marginBottom: '40px' }}>
        <h2 className="section-title" style={{ textAlign: 'left' }}>All Available Songs</h2>
        {songs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'left' }}>No songs have been uploaded yet. Upload songs as an artist to see them here.</p>
        ) : (
          <div className="songs-grid">
            {songs.map((song) => (
              <div 
                key={song._id} 
                className="music-card"
                onClick={() => onPlayTrack(song, songs)}
              >
                <div className="card-image-container">
                  <Music className="card-album-art" />
                  <button className="play-badge">
                    <Play fill="#000" />
                  </button>
                </div>
                <div className="card-title">{song.title}</div>
                <div className="card-desc">By {song.artist?.username || 'Unknown Artist'}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Albums Section */}
      <div id="albums-section" className="section-container">
        <h2 className="section-title" style={{ textAlign: 'left' }}>All Albums</h2>
        {albums.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'left' }}>No albums created yet.</p>
        ) : (
          <div className="albums-grid">
            {albums.map((album) => (
              <div 
                key={album._id} 
                className="music-card"
                onClick={() => onViewAlbum(album._id)}
              >
                <div className="card-image-container" style={{ background: 'linear-gradient(135deg, #1db954, #121212)' }}>
                  <Disc className="card-album-art" style={{ color: 'rgba(255,255,255,0.7)' }} />
                  <button className="play-badge">
                    <Play fill="#000" />
                  </button>
                </div>
                <div className="card-title">{album.title}</div>
                <div className="card-desc">By {album.artist?.username || 'Unknown Artist'}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
