import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';

const Player = ({ currentTrack, onNext, onPrev }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef(null);
  const progressBarRef = useRef(null);

  // Load and play song when it changes
  useEffect(() => {
    if (audioRef.current && currentTrack?.uri) {
      audioRef.current.src = currentTrack.uri;
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(err => {
          console.error("Playback error:", err);
          setIsPlaying(false);
        });
      } else {
        // Auto-play when a new track is selected
        setIsPlaying(true);
        audioRef.current.play().catch(err => {
          console.error("Playback error on autoplay:", err);
          setIsPlaying(false);
        });
      }
    }
  }, [currentTrack]);

  // Handle Play/Pause toggle
  const togglePlay = () => {
    if (!audioRef.current || !currentTrack) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(err => console.error(err));
      setIsPlaying(true);
    }
  };

  // Sync state with HTML5 Audio element
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (onNext) {
      onNext();
    }
  };

  // Handle Volume adjustments
  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
    setIsMuted(val === 0);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      const newMute = !isMuted;
      setIsMuted(newMute);
      audioRef.current.muted = newMute;
    }
  };

  // Handle seeking via clicking progress bar
  const handleProgressBarClick = (e) => {
    if (!audioRef.current || duration === 0) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percentage = clickX / width;
    const newTime = percentage * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Helper to format seconds to MM:SS
  const formatTime = (secs) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="player-bar">
      {/* Track Details */}
      <div className="player-track-info">
        <div className="player-art">
          <Music size={24} />
        </div>
        {currentTrack ? (
          <div className="player-meta">
            <div className="player-song-title">{currentTrack.title}</div>
            <div className="player-song-artist">
              {currentTrack.artist?.username || 'Unknown Artist'}
            </div>
          </div>
        ) : (
          <div className="player-meta">
            <div className="player-song-title" style={{ color: 'var(--text-subdued)' }}>No Track Selected</div>
            <div className="player-song-artist">-</div>
          </div>
        )}
      </div>

      {/* Playback Controls */}
      <div className="player-controls">
        <div className="control-buttons">
          <button className="player-btn" onClick={onPrev} disabled={!currentTrack}>
            <SkipBack size={20} />
          </button>
          
          <button className="player-btn play-pause-btn" onClick={togglePlay} disabled={!currentTrack}>
            {isPlaying ? <Pause size={20} fill="#000" /> : <Play size={20} fill="#000" style={{ marginLeft: '2px' }} />}
          </button>
          
          <button className="player-btn" onClick={onNext} disabled={!currentTrack}>
            <SkipForward size={20} />
          </button>
        </div>

        <div className="progress-container">
          <span className="time-stamp">{formatTime(currentTime)}</span>
          <div 
            className="progress-bar-bg" 
            ref={progressBarRef}
            onClick={handleProgressBarClick}
          >
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <span className="time-stamp">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume / Extra Controls */}
      <div className="player-extra-controls">
        <button className="player-btn" onClick={toggleMute} disabled={!currentTrack}>
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <div className="volume-bar">
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume} 
            onChange={handleVolumeChange}
            style={{ 
              width: '100%',
              accentColor: 'var(--primary)',
              cursor: 'pointer',
              height: '4px',
              backgroundColor: '#535353',
              borderRadius: '2px'
            }}
            disabled={!currentTrack}
          />
        </div>
      </div>

      {/* Hidden audio tag */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleAudioEnded}
      />
    </div>
  );
};

export default Player;
