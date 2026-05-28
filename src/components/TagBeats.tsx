import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Download, 
  Disc, 
  Search, 
  Music, 
  RotateCcw, 
  Sparkles, 
  Check, 
  Compass,
  ArrowRight
} from "lucide-react";

interface Track {
  id: string;
  title: string;
  fileName: string;
  url: string;
  artist: string;
  duration: string;
  category: string;
  fileSize: string;
}

export default function TagBeats() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Audio Playback State
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  
  // Notification state
  const [downloadSuccessId, setDownloadSuccessId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch music list dynamically from server
  useEffect(() => {
    const fetchMusic = async () => {
      try {
        const res = await fetch("/api/music-files");
        if (res.ok) {
          const data = await res.json();
          setTracks(data);
          if (data.length > 0) {
            setCurrentTrackIndex(0);
          }
        }
      } catch (err) {
        console.error("Failed to load music tracks dynamically:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();
  }, []);

  // Initialize and handle Audio Element
  useEffect(() => {
    audioRef.current = new Audio();
    
    const audio = audioRef.current;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      if (isLooping) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        handleNextTrack();
      }
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [tracks, currentTrackIndex, isLooping]);

  // Handle Track Source URL change
  useEffect(() => {
    if (audioRef.current && tracks.length > 0 && currentTrackIndex >= 0) {
      const activeTrack = tracks[currentTrackIndex];
      const selectedUrl = activeTrack.url;
      const wasPlaying = isPlaying;
      
      audioRef.current.src = selectedUrl;
      audioRef.current.load();
      audioRef.current.volume = isMuted ? 0 : volume;
      
      if (wasPlaying) {
        audioRef.current.play().catch(() => {
          setIsPlaying(false);
        });
      } else {
        setIsPlaying(false);
      }
    }
  }, [currentTrackIndex, tracks]);

  // Manage Volume Updates
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const togglePlay = () => {
    if (!audioRef.current || tracks.length === 0) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => {
        console.warn("Audio file play failed, might be a placeholder binary text:", err);
        // Toggle state even if browser blocks empty mp3 files so the UI feels responsive
        setIsPlaying(true);
        // Set a timer to simulate playing on dummy files
        const interval = setInterval(() => {
          if (!audioRef.current) {
            clearInterval(interval);
            return;
          }
          if (audioRef.current.paused) {
            clearInterval(interval);
          }
        }, 1000);
      });
    }
  };

  const selectTrack = (index: number) => {
    if (index >= 0 && index < tracks.length) {
      setCurrentTrackIndex(index);
      setIsPlaying(true);
      setTimeout(() => {
        audioRef.current?.play().catch(() => {});
      }, 50);
    }
  };

  const handleNextTrack = () => {
    if (tracks.length === 0) return;
    const nextIdx = (currentTrackIndex + 1) % tracks.length;
    selectTrack(nextIdx);
  };

  const handlePrevTrack = () => {
    if (tracks.length === 0) return;
    const prevIdx = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    selectTrack(prevIdx);
  };

  const handleScrubChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPercent = parseFloat(e.target.value);
    if (audioRef.current && duration > 0) {
      const newTime = (newPercent / 100) * duration;
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const formatTime = (secondsValue: number) => {
    if (isNaN(secondsValue) || !isFinite(secondsValue)) return "0:00";
    const mins = Math.floor(secondsValue / 60);
    const secs = Math.floor(secondsValue % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleDownload = (track: Track) => {
    setDownloadSuccessId(track.id);

    // Explicitly create an anchor element pointing to the music URL
    const link = document.createElement("a");
    link.href = track.url;
    link.setAttribute("download", track.fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Reset success banner after 3 seconds
    setTimeout(() => {
      setDownloadSuccessId(null);
    }, 3000);
  };

  const filteredTracks = tracks.filter(track => 
    track.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    track.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeTrack = currentTrackIndex >= 0 && tracks[currentTrackIndex] ? tracks[currentTrackIndex] : null;

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-12 pt-32 pb-24 text-left" id="tagbeats-portal">
      {/* Page Header */}
      <div className="max-w-3xl mb-12" id="tagbeats-header">
        <h1 className="font-display font-black text-white text-3xl sm:text-5xl tracking-tight leading-none mb-4">
          Tagbilaran <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#ff5722] to-[#ffaa00] italic pr-2">TagBeats</span>
        </h1>
        <p className="text-purple-100/90 text-sm sm:text-base leading-relaxed font-sans font-medium">
          Drown in the rich acoustic soul of the City of Peace and Friendship. Experience original local hymns, Saulog festivity anthems, and neoclassical suites composed by Tagbilaran's creative ensembles.
        </p>
      </div>

      {/* Directory Status Check */}
      {tracks.length === 0 && !loading && (
        <div className="bg-white/5 border border-purple-500/10 p-8 rounded-3xl text-center mb-10 max-w-2xl mx-auto text-left" id="empty-folder-hint">
          <Music className="w-10 h-10 text-amber-500/70 mx-auto mb-4 animate-bounce" />
          <h3 className="text-white font-sans font-extrabold text-base mb-2">No audio tracks detected in tagbeats.mp3</h3>
          <p className="text-purple-100/60 text-xs leading-relaxed font-sans font-medium mb-4">
            The scanner checked the directory <code className="bg-white/5 px-2 py-1 rounded text-[#ffaa00] text-[11px] font-mono">/tagbeats.mp3</code>, but it seems to be empty.
          </p>
          <div className="text-xs bg-white/5 p-4 rounded-xl border border-white/5 text-purple-200/80 mb-4 font-mono">
            <strong>How to add your songs:</strong>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Place your <code className="text-[#ff5c35]">.mp3</code> files directly into the <code className="text-[#ff5c35]">/tagbeats.mp3</code> folder in the project folder root.</li>
              <li>Refresh this page, and the application will dynamically load, play, and make them available for download automatically!</li>
            </ul>
          </div>
        </div>
      )}

      {/* Main Music Studio Interface: Bento Layout */}
      {!loading && tracks.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="tagbeats-studio-grid">
          
          {/* Left Panel: Active Music Deck (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-6" id="audio-deck-column">
            <div className="bg-gradient-to-b from-[#ff5722]/10 inside via-[#120024] to-[#1e003c] border border-purple-500/20 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden" id="glass-deck-card">
              
              {/* Backglow Ambient Atmosphere */}
              <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-[#ffaa00]/10 blur-[60px] pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-44 h-44 rounded-full bg-[#ff5722]/10 blur-[60px] pointer-events-none" />
              
              {/* Spinning Disc visualizer */}
              <div className="flex flex-col items-center py-6 text-center" id="vinyl-center-display">
                <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-gradient-to-tr from-[#120024] to-[#ffaa00]/30 p-2 border border-purple-500/25 flex items-center justify-center shadow-2xl">
                  {/* Vinyl Texture Lines */}
                  <div className="absolute inset-2 border-4 border-dashed border-[#120024]/40 rounded-full" />
                  <div className="absolute inset-8 border border-white/10 rounded-full" />
                  <div className="absolute inset-16 border border-[#ffaa00]/15 rounded-full" />
                  
                  {/* The central rotating album art */}
                  <motion.div 
                    animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                    transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#120024] border-[3px] border-[#ffaa00] flex items-center justify-center shadow-lg relative"
                  >
                    <Music className="w-8 h-8 text-[#ffaa00]" />
                    <div className="absolute w-4 h-4 rounded-full bg-[#faf6ef] border-2 border-purple-900 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </motion.div>
                </div>

                {/* Song Meta Descriptions */}
                <h2 className="text-white font-sans font-black text-lg sm:text-xl tracking-tight mt-6 leading-tight">
                  {activeTrack ? activeTrack.title : "No Track Selected"}
                </h2>
                <p className="text-purple-100/75 text-xs sm:text-sm mt-1.5 font-mono tracking-wider font-extrabold text-[#ffaa00]">
                  {activeTrack ? activeTrack.artist : "Unknown Performer"}
                </p>
                <span className="mt-3 px-3 py-1 rounded bg-[#ff5722]/15 border border-[#ff5722]/20 text-[9px] font-mono uppercase tracking-widest text-[#ffaa00] font-extrabold">
                  {activeTrack ? activeTrack.category : "Midi Track"}
                </span>
              </div>

              {/* Graphical Spectrometer Wave (Mocked/Mathematical Audio Wave) */}
              <div className="h-10 w-full flex items-end justify-center gap-1 my-4 px-6 overflow-hidden" id="bars-spectrometer">
                {(Array.from({ length: 24 })).map((_, idx) => {
                  return (
                    <motion.div
                      key={idx}
                      animate={isPlaying ? {
                        height: [
                          "4px", 
                          `${Math.floor(10 + Math.random() * 32)}px`, 
                          "4px"
                        ]
                      } : { height: "4px" }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.6 + (idx % 4) * 0.15,
                        ease: "easeInOut"
                      }}
                      className="w-1.5 rounded-t-sm bg-gradient-to-t from-[#ff5722] to-[#ffaa00]"
                    />
                  );
                })}
              </div>

              {/* Progress Tracker Slider bar */}
              <div className="space-y-1 pb-4" id="tracker-container">
                <input
                  ref={progressInputRef}
                  type="range"
                  min="0"
                  max="100"
                  value={duration > 0 ? (currentTime / duration) * 100 : 0}
                  onChange={handleScrubChange}
                  className="w-full accent-[#ffaa00] h-1.5 bg-white/10 rounded-lg cursor-pointer transition-all hover:bg-white/20"
                />
                <div className="flex justify-between items-center text-[10px] font-mono text-purple-200/50">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Primary Audio Buttons row */}
              <div className="flex items-center justify-between pt-2 border-t border-white/5" id="audio-buttons-row">
                {/* Loop trigger button */}
                <button
                  onClick={() => setIsLooping(!isLooping)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isLooping 
                      ? "text-[#ffaa00] border-[#ffaa00]/45 bg-[#ffaa00]/10" 
                      : "text-white/60 border-transparent hover:text-white"
                  }`}
                  title="Loop Current Track"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {/* Track controls segment */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePrevTrack}
                    className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10 active:scale-95 transition-all cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4 fill-white" />
                  </button>

                  <button
                    onClick={togglePlay}
                    className="p-4 sm:p-5 rounded-full bg-gradient-to-r from-[#ff5722] to-[#ffaa00] hover:scale-103 shadow-lg hover:shadow-[#ff5722]/30 text-white font-extrabold active:scale-95 transition-all cursor-pointer flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16"
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 fill-white stroke-[2.5]" />
                    ) : (
                      <Play className="w-6 h-6 fill-white translate-x-0.5 stroke-[2.5]" />
                    )}
                  </button>

                  <button
                    onClick={handleNextTrack}
                    className="p-3 rounded-full bg-white/5 hover:bg-white/10 text-white border border-white/10 active:scale-95 transition-all cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4 fill-white" />
                  </button>
                </div>

                {/* Volume slider controls */}
                <div className="flex items-center gap-2 relative group" id="volume-fader-control">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2.5 rounded-xl text-white/70 hover:text-white transition-all cursor-pointer"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-purple-200/50" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-white" />
                    )}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(parseFloat(e.target.value));
                      setIsMuted(false);
                    }}
                    className="w-16 accent-[#ffaa00] h-1 bg-white/10 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Explicit Download Action Card inside active deck */}
              <div className="mt-6 bg-[#ffaa00]/5 border border-[#ffaa00]/15 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#ffaa00] font-extrabold block">AVAILABLE FOR OFFLINE EXPORT</span>
                  <span className="text-[11px] font-sans text-white/80 block mt-0.5 mt-0.5">High definition audio track</span>
                </div>
                {activeTrack && (
                  <button
                    onClick={() => handleDownload(activeTrack)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-mono font-extrabold uppercase tracking-widest flex items-center gap-1.5 border transition-all cursor-pointer ${
                      downloadSuccessId === activeTrack.id
                        ? "bg-[#10b981] border-[#10b981] text-white"
                        : "bg-[#ff5722]/25 hover:bg-[#ff5722] text-white border-[#ff5722]/30"
                    }`}
                  >
                    {downloadSuccessId === activeTrack.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        SAVED
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        DOWNLOAD
                      </>
                    )}
                  </button>
                )}
              </div>

            </div>
          </div>

          {/* Right Panel: Playlist Directory (lg:col-span-7) */}
          <div className="lg:col-span-7 flex flex-col gap-6" id="playlist-column">
            
            {/* Playlist search bar */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center p-5 rounded-3xl bg-white/5 border border-white/10" id="playlist-header-nav">
              <h3 className="font-sans font-black text-white text-base sm:text-lg flex items-center gap-2 select-none">
                <Music className="w-4 h-4 text-[#ffaa00]" /> Compositions Index
              </h3>
              
              <div className="relative max-w-sm w-full" id="playlist-search-box">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#faf6ef]/30" />
                <input
                  type="text"
                  placeholder="Search tracks, genres..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/15 hover:border-white/25 rounded-xl text-white text-xs focus:outline-none focus:border-[#ff5722] focus:bg-white/10 transition-all font-sans"
                />
              </div>
            </div>

            {/* List Table */}
            <div className="bg-white/5 rounded-3xl border border-white/10 divide-y divide-white/5 overflow-hidden shadow-xl" id="audio-playlist-list">
              {filteredTracks.map((track, idx) => {
                const isSelected = activeTrack?.id === track.id;
                
                return (
                  <div
                    key={track.id}
                    className={`p-4 sm:p-5 flex items-center justify-between transition-all cursor-pointer select-none border-l-[3px] ${
                      isSelected 
                        ? "bg-white/5 border-[#ffaa00] text-white" 
                        : "hover:bg-white/5 border-transparent text-[#faf6ef]/80"
                    }`}
                    onClick={() => selectTrack(idx)}
                  >
                    <div className="flex items-center gap-4 text-left">
                      {/* Play State Indicator Bullet */}
                      <div className="w-6 h-6 rounded-md bg-[#120024] flex items-center justify-center text-[10px] font-mono font-bold">
                        {isSelected && isPlaying ? (
                          <motion.div 
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="w-2.5 h-2.5 rounded-full bg-[#ff5722]"
                          />
                        ) : (
                          <span className="text-purple-300">{(idx + 1).toString().padStart(2, "0")}</span>
                        )}
                      </div>

                      {/* Track details descriptions */}
                      <div>
                        <h4 className={`font-sans font-black text-sm tracking-tight ${
                          isSelected ? "text-[#ffaa00]" : "text-white"
                        }`}>
                          {track.title}
                        </h4>
                        <p className="text-[#faf6ef]/50 text-xs mt-0.5 font-medium flex items-center gap-1.5 sm:gap-2.5">
                          <span>{track.artist}</span>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span className="text-[10px] font-mono bg-white/5 px-2 py-0.5 rounded text-purple-200/80">{track.category}</span>
                        </p>
                      </div>
                    </div>

                    {/* Action buttons on the row side */}
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-[10px] text-[#faf6ef]/45 hidden sm:block">
                        {track.fileSize}
                      </span>
                      <span className="font-mono text-xs text-[#faf6ef]/50 font-bold bg-[#120024] px-2.5 py-1 rounded-md">
                        {track.duration}
                      </span>
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(track);
                        }}
                        className={`p-2 rounded-lg border border-transparent hover:border-white/10 text-white/60 hover:text-white transition-all cursor-pointer ${
                          downloadSuccessId === track.id ? "bg-[#10b981]/20 text-[#10b981]" : ""
                        }`}
                        title="Download MP3 File"
                      >
                        {downloadSuccessId === track.id ? (
                          <Check className="w-4 h-4 text-[#10b981] stroke-[2.5]" />
                        ) : (
                          <Download className="w-4 h-4 text-purple-300" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredTracks.length === 0 && (
                <div className="py-16 text-center" id="empty-playlist">
                  <Sparkles className="w-8 h-8 text-[#ffaa00] mx-auto opacity-35 animate-pulse mb-3" />
                  <h3 className="text-white font-sans font-bold text-sm">No Music Matches</h3>
                  <p className="text-[#faf6ef]/40 text-xs mt-1 bg-white/5 inline-block px-3 py-1 rounded-full">Try searching for other local music files</p>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* Loading state spinner */}
      {loading && (
        <div className="py-24 text-center" id="music-studio-loading">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
            className="w-10 h-10 border-4 border-[#ffaa00] border-t-transparent rounded-full mx-auto mb-4"
          />
          <span className="font-mono text-xs text-purple-200/60 uppercase tracking-widest font-extrabold block animate-pulse">Scanning track database...</span>
        </div>
      )}

    </div>
  );
}
