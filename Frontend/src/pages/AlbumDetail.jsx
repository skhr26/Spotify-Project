import React, { useState, useEffect } from 'react';
import { Play, ArrowLeft, Disc, Music } from 'lucide-react';
import { API_BASE_URL } from '../config';

const AlbumDetail = ({ albumId, onBack, onPlayTrack }) => {
  const [album, setAlbum] = useState(null);
  const [albumSongs, setAlbumSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAlbumData = async () => {
      setLoading(true);
      setError('');
      try {
        // 1. Fetch the album details
        const albumRes = await fetch(`${API_BASE_URL}/api/music/album/${albumId}`, {
          credentials: 'include'
        });
        const albumData = await albumRes.json();
        
        if (!albumRes.ok) {
          throw new Error(albumData.message || 'Failed to fetch album details');
        }
        
        const fetchedAlbum = albumData.album;
        setAlbum(fetchedAlbum);

        // 2. Fetch all songs in order to find details for the IDs inside fetchedAlbum.musics
        const songsRes = await fetch(`${API_BASE_URL}/api/music/`, {
          credentials: 'include'
        });
        const songsData = await songsRes.json();

        if (songsRes.ok && fetchedAlbum) {
          const allSongs = songsData.musics || [];
          
          // Map the album's music IDs back to the actual song object details
          // Keep the original order specified in the album.musics array
          const matchedSongs = (fetchedAlbum.musics || [])
            .map(id => allSongs.find(song => song._id === id))
            .filter(song => song !== undefined); // remove duplicates/nulls
            
          setAlbumSongs(matchedSongs);
        }
      } catch (err) {
        console.error('Error fetching album details:', err);
        setError(err.message || 'Error loading album.');
      } finally {
        setLoading(false);
      }
    };

    if (albumId) {
      fetchAlbumData();
    }
  }, [albumId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <span className="spinner" />
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="content-body" style={{ textAlign: 'left' }}>
        <button 
          onClick={onBack} 
          style={{ 
            background: 'none', 
            border: 'none', 
            color: 'var(--text-main)', 
            cursor: 'pointer', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            fontSize: '15px', 
            fontWeight: '600', 
            marginBottom: '20px' 
          }}
        >
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </button>
        <div className="auth-error">{error || 'Album not found.'}</div>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'left' }}>
      {/* Banner / Header */}
      <div className="album-header-banner">
        <div className="album-banner-art">
          <Disc size={72} style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
        </div>
        <div className="album-banner-info">
          <button 
            onClick={onBack}
            style={{
              background: 'rgba(0,0,0,0.3)',
              border: 'none',
              color: 'var(--text-main)',
              padding: '6px 12px',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              width: 'fit-content',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '10px'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <span className="album-type">Album</span>
          <h1 className="album-large-title" style={{ margin: 0 }}>{album.title}</h1>
          <div className="album-meta-info">
            <span className="album-meta-artist">{album.artist?.username || 'Unknown Artist'}</span>
            <span className="bullet-separator">•</span>
            <span>{albumSongs.length} song(s)</span>
          </div>
        </div>
      </div>

      {/* Songs Table */}
      <div className="songs-table-container">
        {albumSongs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>This album has no songs.</p>
        ) : (
          <table className="songs-table">
            <thead>
              <tr>
                <th className="song-row-num">#</th>
                <th>Title</th>
                <th>Artist</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Play</th>
              </tr>
            </thead>
            <tbody>
              {albumSongs.map((song, index) => (
                <tr key={song._id}>
                  <td className="song-row-num" style={{ fontWeight: '500' }}>{index + 1}</td>
                  <td className="song-title-cell">{song.title}</td>
                  <td>{song.artist?.username || 'Unknown Artist'}</td>
                  <td>
                    <button 
                      className="song-row-play-btn"
                      onClick={() => onPlayTrack(song, albumSongs)}
                    >
                      <Play size={18} fill="currentColor" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AlbumDetail;
