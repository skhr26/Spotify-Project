import React, { useState, useEffect } from 'react';
import { UploadCloud, Check, Plus, Trash2, Copy, Disc, Music, FileAudio } from 'lucide-react';
import { API_BASE_URL } from '../config';

const ArtistDashboard = ({ activeSection = 'upload' }) => {
  const [songs, setSongs] = useState([]);
  const [selectedSongs, setSelectedSongs] = useState([]);
  const [songTitle, setSongTitle] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [albumTitle, setAlbumTitle] = useState('');
  
  // Status states
  const [uploading, setUploading] = useState(false);
  const [creatingAlbum, setCreatingAlbum] = useState(false);
  const [songsLoading, setSongsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Fetch all songs to select from
  const fetchAllSongs = async () => {
    setSongsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/music/`, {
        credentials: 'include'
      });
      const data = await response.json();
      if (response.ok) {
        setSongs(data.musics || []);
      }
    } catch (err) {
      console.error('Error fetching songs for artist:', err);
    } finally {
      setSongsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllSongs();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setAudioFile(e.target.files[0]);
    }
  };

  // Upload track
  const handleUploadMusic = async (e) => {
    e.preventDefault();
    if (!audioFile || !songTitle) {
      setError('Please provide a song title and audio file');
      return;
    }

    setUploading(true);
    setError('');
    setMessage('');

    const formData = new FormData();
    formData.append('music', audioFile);
    formData.append('title', songTitle);

    try {
      const response = await fetch(`${API_BASE_URL}/api/music/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Upload failed');
      }

      setMessage(`Song "${songTitle}" uploaded successfully!`);
      setSongTitle('');
      setAudioFile(null);
      // Re-fetch song list to make the new song available in the album creator
      await fetchAllSongs();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred during upload');
    } finally {
      setUploading(false);
    }
  };

  // Create album
  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!albumTitle) {
      setError('Please provide an album title');
      return;
    }
    if (selectedSongs.length === 0) {
      setError('Please select at least one song for the album');
      return;
    }

    setCreatingAlbum(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/music/album`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: albumTitle,
          musicIds: selectedSongs
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Album creation failed');
      }

      setMessage(`Album "${albumTitle}" created successfully with ${selectedSongs.length} track(s)!`);
      setAlbumTitle('');
      setSelectedSongs([]);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred during album creation');
    } finally {
      setCreatingAlbum(false);
    }
  };

  const toggleSelectSong = (songId) => {
    if (selectedSongs.includes(songId)) {
      setSelectedSongs(selectedSongs.filter(id => id !== songId));
    } else {
      setSelectedSongs([...selectedSongs, songId]);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(''), 2000);
  };

  return (
    <div className="content-body" style={{ textAlign: 'left' }}>
      <h1 style={{ fontSize: '32px', margin: '0 0 24px 0', fontWeight: 'bold' }}>
        {activeSection === 'upload' ? 'Upload Music' : 'Create Album'}
      </h1>

      {message && <div className="success-alert">{message}</div>}
      {error && <div className="auth-error">{error}</div>}

      <div className="artist-panels">
        {/* Upload Track Panel */}
        {activeSection === 'upload' && (
          <div className="artist-card-panel">
            <div className="artist-panel-header">
              <UploadCloud style={{ marginRight: '10px', verticalAlign: 'middle' }} />
              <span>Upload New Song</span>
            </div>

            <form onSubmit={handleUploadMusic} style={{ maxWidth: '600px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="song-title">Song Title</label>
                <input
                  className="form-input"
                  type="text"
                  id="song-title"
                  placeholder="Enter song title"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Audio File</label>
                <div 
                  className="upload-dropzone"
                  onClick={() => document.getElementById('music-file-input').click()}
                >
                  <FileAudio className="upload-icon" />
                  <div className="upload-text">
                    Click to browse and choose your song file
                  </div>
                  {audioFile && (
                    <div className="upload-file-name">
                      Selected: {audioFile.name} ({(audioFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </div>
                  )}
                </div>
                <input
                  className="file-input-hidden"
                  type="file"
                  id="music-file-input"
                  accept="audio/*"
                  onChange={handleFileChange}
                  required
                />
              </div>

              <button 
                className="btn-primary-rect" 
                type="submit" 
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <span className="spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }} />
                    Uploading...
                  </>
                ) : 'Upload Song'}
              </button>
            </form>
          </div>
        )}

        {/* Album Builder Panel */}
        {activeSection === 'create-album' && (
          <div className="artist-card-panel">
            <div className="artist-panel-header">
              <Disc style={{ marginRight: '10px', verticalAlign: 'middle' }} />
              <span>Create New Album</span>
            </div>

            <form onSubmit={handleCreateAlbum} className="album-builder-layout">
              {/* Left side: Form Info */}
              <div>
                <div className="form-group">
                  <label className="form-label" htmlFor="album-title">Album Title</label>
                  <input
                    className="form-input"
                    type="text"
                    id="album-title"
                    placeholder="Enter album title"
                    value={albumTitle}
                    onChange={(e) => setAlbumTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Selected Tracks ({selectedSongs.length})</label>
                  <div className="selected-tracks-list">
                    {selectedSongs.length === 0 ? (
                      <div className="empty-placeholder">
                        <Music size={32} />
                        <span>Select songs from the list on the right</span>
                      </div>
                    ) : (
                      songs
                        .filter(s => selectedSongs.includes(s._id))
                        .map((song, idx) => (
                          <div key={song._id} className="artist-song-item" style={{ padding: '8px 12px' }}>
                            <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{idx + 1}. {song.title}</span>
                            <button
                              type="button"
                              className="btn-icon-action"
                              onClick={() => toggleSelectSong(song._id)}
                              style={{ color: '#ef4444' }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                <button 
                  className="btn-primary-rect" 
                  type="submit" 
                  disabled={creatingAlbum || selectedSongs.length === 0}
                >
                  {creatingAlbum ? (
                    <>
                      <span className="spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }} />
                      Creating...
                    </>
                  ) : 'Compile & Create Album'}
                </button>
              </div>

              {/* Right side: Selectable Songs list */}
              <div>
                <label className="form-label">Select songs from Database</label>
                <div 
                  style={{ 
                    background: 'rgba(0, 0, 0, 0.25)', 
                    border: '1px solid var(--border-subtle)', 
                    borderRadius: '6px', 
                    padding: '12px',
                    maxHeight: '380px',
                    overflowY: 'auto'
                  }}
                >
                  {songsLoading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                      <span className="spinner" />
                    </div>
                  ) : songs.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
                      No songs found in database. Upload some songs first.
                    </p>
                  ) : (
                    songs.map(song => {
                      const isSelected = selectedSongs.includes(song._id);
                      return (
                        <div 
                          key={song._id} 
                          className="artist-song-item" 
                          style={{ 
                            marginBottom: '8px',
                            border: isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                            background: isSelected ? 'rgba(29,185,84,0.08)' : 'rgba(255,255,255,0.03)'
                          }}
                        >
                          <div className="artist-song-info">
                            <button
                              type="button"
                              className="btn-icon-action"
                              onClick={() => toggleSelectSong(song._id)}
                              style={{ 
                                color: isSelected ? '#000' : 'var(--text-muted)',
                                backgroundColor: isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                border: isSelected ? 'none' : '1px solid var(--border-subtle)',
                                width: '24px',
                                height: '24px',
                                borderRadius: '4px'
                              }}
                            >
                              {isSelected ? <Check size={14} /> : <Plus size={14} />}
                            </button>
                            <div>
                              <div style={{ fontSize: '14px', fontWeight: '600' }}>{song.title}</div>
                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                By {song.artist?.username || 'Unknown'}
                              </div>
                            </div>
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="song-id-badge">{song._id}</span>
                            <button
                              type="button"
                              className="btn-icon-action btn-copy"
                              onClick={() => copyToClipboard(song._id)}
                              title="Copy Song ID"
                            >
                              {copiedId === song._id ? <span style={{ color: 'var(--primary)' }}>Copied!</span> : <Copy size={14} />}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtistDashboard;
