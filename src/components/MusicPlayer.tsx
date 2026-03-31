import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  { id: 1, title: 'Neon Overdrive (AI Mix)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'Cybernetic Pulse', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'Digital Horizon', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    playNext();
  };

  return (
    <div className="bg-gray-900/80 border border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.15)] rounded-xl p-4 backdrop-blur-md w-full">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Track Info */}
        <div className="flex items-center gap-4 w-full md:w-1/3">
          <div className="w-12 h-12 shrink-0 rounded-full bg-pink-500/20 border border-pink-400 flex items-center justify-center shadow-[0_0_10px_rgba(236,72,153,0.3)]">
            <Music className={`text-pink-400 ${isPlaying ? 'animate-pulse' : ''}`} size={24} />
          </div>
          <div className="overflow-hidden">
            <h3 className="text-pink-400 font-bold truncate drop-shadow-[0_0_5px_rgba(236,72,153,0.8)]">
              {currentTrack.title}
            </h3>
            <p className="text-xs text-pink-400/60 uppercase tracking-widest mt-1">AI Generated</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center w-full md:w-1/3 gap-3">
          <div className="flex items-center gap-6">
            <button onClick={playPrev} className="text-cyan-400 hover:text-cyan-300 hover:drop-shadow-[0_0_8px_#22d3ee] transition-all">
              <SkipBack size={24} />
            </button>
            <button
              onClick={togglePlay}
              className="w-12 h-12 flex items-center justify-center rounded-full bg-cyan-500/20 border border-cyan-400 text-cyan-400 hover:bg-cyan-500/40 hover:shadow-[0_0_15px_#22d3ee] transition-all"
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
            </button>
            <button onClick={playNext} className="text-cyan-400 hover:text-cyan-300 hover:drop-shadow-[0_0_8px_#22d3ee] transition-all">
              <SkipForward size={24} />
            </button>
          </div>
          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Volume */}
        <div className="flex items-center justify-end gap-3 w-full md:w-1/3">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-pink-400 hover:text-pink-300 hover:drop-shadow-[0_0_8px_#ec4899] transition-all"
          >
            {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (parseFloat(e.target.value) > 0) setIsMuted(false);
            }}
            className="w-24 h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
        </div>
      </div>
    </div>
  );
}
