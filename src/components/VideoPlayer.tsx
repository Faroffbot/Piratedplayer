import React, { useState, useRef, useEffect, useCallback } from 'react';
import Hls from 'hls.js';
import { 
  Play, Pause, Volume2, VolumeX, Volume1, Maximize, Minimize, 
  Settings, Type, Sun, Moon,
  FastForward, Rewind, Check, FileUp, Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatTime } from '../utils/formatTime';
import { cn } from '../utils/cn';

interface VideoPlayerProps {
  src: string;
}

export default function VideoPlayer({ src }: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [buffered, setBuffered] = useState(0);
  
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [brightness, setBrightness] = useState(1); // 0.1 to 2.0
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [showControls, setShowControls] = useState(true);
  const [activeIndicator, setActiveIndicator] = useState<{type: 'volume' | 'brightness', value: number} | null>(null);
  
  const controlsTimeoutRef = useRef<number | null>(null);
  const indicatorTimeoutRef = useRef<number | null>(null);

  interface TrackInfo {
    id: string;
    label: string;
    type: 'hls' | 'native';
    index: number;
  }

  const [subtitles, setSubtitles] = useState<TrackInfo[]>([]);
  const [activeSubtitleId, setActiveSubtitleId] = useState<string>('off');
  const [customTracks, setCustomTracks] = useState<{url: string, label: string}[]>([]);
  
  const [audioTracks, setAudioTracks] = useState<TrackInfo[]>([]);
  const [activeAudioTrackId, setActiveAudioTrackId] = useState<string>('');
  
  const [showSettings, setShowSettings] = useState(false);

  const refreshTracks = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    // Refresh Subtitles
    const newSubs: TrackInfo[] = [];
    if (hlsRef.current && hlsRef.current.subtitleTracks && hlsRef.current.subtitleTracks.length > 0) {
      hlsRef.current.subtitleTracks.forEach((t, i) => {
        newSubs.push({
          id: `hls-sub-${i}`,
          label: t.name || t.language || `Track ${i + 1}`,
          type: 'hls',
          index: i
        });
      });
    } else {
      for (let i = 0; i < video.textTracks.length; i++) {
        const track = video.textTracks[i];
        if (track.kind === 'subtitles' || track.kind === 'captions') {
          newSubs.push({
            id: `native-sub-${i}`,
            label: track.label || track.language || `Track ${i + 1}`,
            type: 'native',
            index: i
          });
        }
      }
    }
    setSubtitles(newSubs);

    // Refresh Audio Tracks
    const newAudio: TrackInfo[] = [];
    if (hlsRef.current && hlsRef.current.audioTracks && hlsRef.current.audioTracks.length > 0) {
      hlsRef.current.audioTracks.forEach((t, i) => {
        newAudio.push({
          id: `hls-audio-${i}`,
          label: t.name || t.language || `Audio ${i + 1}`,
          type: 'hls',
          index: i
        });
      });
      setActiveAudioTrackId(`hls-audio-${hlsRef.current.audioTrack}`);
    } else {
      // Very basic support for native audio tracks if available (rare in normal browsers except Safari)
      const nativeAudioTracks = (video as any).audioTracks;
      if (nativeAudioTracks && nativeAudioTracks.length > 0) {
        for (let i = 0; i < nativeAudioTracks.length; i++) {
          const track = nativeAudioTracks[i];
          newAudio.push({
            id: `native-audio-${i}`,
            label: track.label || track.language || `Audio ${i + 1}`,
            type: 'native',
            index: i
          });
          if (track.enabled) {
            setActiveAudioTrackId(`native-audio-${i}`);
          }
        }
      }
    }
    setAudioTracks(newAudio);
  }, []);

  // Initialize Video & HLS
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    if (src.endsWith('.m3u8')) {
      if (Hls.isSupported()) {
        const hls = new Hls();
        hlsRef.current = hls;
        
        hls.loadSource(src);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          refreshTracks();
          video.play().catch(e => console.log("Auto-play blocked", e));
        });
        hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED, () => {
          refreshTracks();
        });
        hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, () => {
          refreshTracks();
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
      }
    } else {
      video.src = src;
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [src, refreshTracks]);

  // Handle Event Listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTimeUpdate = () => setCurrentTime(video.currentTime);
    const onLoadedMetadata = () => {
      setDuration(video.duration);
      refreshTracks();
    };
    const onProgress = () => {
      if (video.buffered.length > 0) {
        setBuffered(video.buffered.end(video.buffered.length - 1));
      }
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('progress', onProgress);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('progress', onProgress);
    };
  }, []);

  // Controls Visibility
  const handleMouseMove = () => {
    setShowControls(true);
    resetControlsTimeout();
  };

  const handleMouseLeave = () => {
    if (playing) {
      setShowControls(false);
    }
  };

  const resetControlsTimeout = () => {
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (playing && !showSettings) setShowControls(false);
    }, 3000);
  };

  useEffect(() => {
    resetControlsTimeout();
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [playing, showSettings]);

  // Video Actions
  const togglePlay = () => {
    if (videoRef.current) {
      if (playing) videoRef.current.pause();
      else videoRef.current.play();
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => console.log(err));
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const advanceTime = (amount: number) => {
    if (videoRef.current) {
      const newTime = Math.max(0, Math.min(videoRef.current.currentTime + amount, duration));
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // Gestures (Volume / Brightness)
  const isDraggingRef = useRef(false);
  const gestureTypeRef = useRef<'volume' | 'brightness' | null>(null);
  const startYRef = useRef(0);
  const startValRef = useRef(0);

  const triggerIndicator = (type: 'volume' | 'brightness', val: number) => {
    setActiveIndicator({ type, value: val });
    if (indicatorTimeoutRef.current) clearTimeout(indicatorTimeoutRef.current);
    indicatorTimeoutRef.current = window.setTimeout(() => {
      setActiveIndicator(null);
    }, 1500);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!containerRef.current || e.button !== 0) return; // Only left click / touch
    
    // Don't trigger if clicking controls
    if ((e.target as HTMLElement).closest('.video-controls')) return;

    isDraggingRef.current = true;
    startYRef.current = e.clientY;
    
    const rect = containerRef.current.getBoundingClientRect();
    const isRightSide = e.clientX > rect.left + rect.width / 2;
    
    gestureTypeRef.current = isRightSide ? 'volume' : 'brightness';
    startValRef.current = isRightSide ? volume : brightness;
    
    containerRef.current.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !containerRef.current || !gestureTypeRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const deltaY = e.clientY - startYRef.current;
    
    // Max drag distance is roughly half height = 100% change
    const deltaPercent = -(deltaY / (rect.height / 1.5)); 

    if (gestureTypeRef.current === 'volume') {
      let newVol = Math.max(0, Math.min(1, startValRef.current + deltaPercent));
      setVolume(newVol);
      if (videoRef.current) videoRef.current.volume = newVol;
      triggerIndicator('volume', newVol);
    } else {
      let newBright = Math.max(0.1, Math.min(2, startValRef.current + deltaPercent * 1.5));
      setBrightness(newBright);
      triggerIndicator('brightness', newBright);
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) {
      // If just a tap, toggle play or controls
      if (!(e.target as HTMLElement).closest('.video-controls')) {
        togglePlay();
      }
    }
    isDraggingRef.current = false;
    gestureTypeRef.current = null;
    if (containerRef.current) containerRef.current.releasePointerCapture(e.pointerId);
  };

  const handleMuteToggle = () => {
    if (videoRef.current) {
      if (muted) {
        videoRef.current.muted = false;
        videoRef.current.volume = volume || 0.5;
        setVolume(volume || 0.5);
      } else {
        videoRef.current.muted = true;
        videoRef.current.volume = 0;
      }
      setMuted(!muted);
    }
  };

  const changeSubtitle = (subId: string) => {
    setActiveSubtitleId(subId);
    
    if (subId === 'off') {
       if (hlsRef.current) {
         hlsRef.current.subtitleTrack = -1;
         hlsRef.current.subtitleDisplay = false;
       }
       if (videoRef.current) {
         for (let i = 0; i < videoRef.current.textTracks.length; i++) {
           videoRef.current.textTracks[i].mode = 'hidden';
         }
       }
       return;
    }
    
    const trackInfo = subtitles.find(s => s.id === subId);
    if (!trackInfo) return;

    if (trackInfo.type === 'hls' && hlsRef.current) {
       if (videoRef.current) {
          for (let i = 0; i < videoRef.current.textTracks.length; i++) {
            videoRef.current.textTracks[i].mode = 'hidden';
          }
       }
       hlsRef.current.subtitleTrack = trackInfo.index;
       hlsRef.current.subtitleDisplay = true;
    } else if (trackInfo.type === 'native' && videoRef.current) {
       if (hlsRef.current) {
          hlsRef.current.subtitleTrack = -1;
          hlsRef.current.subtitleDisplay = false;
       }
       for (let i = 0; i < videoRef.current.textTracks.length; i++) {
          videoRef.current.textTracks[i].mode = i === trackInfo.index ? 'showing' : 'hidden';
       }
    }
  };

  const changeAudioTrack = (trackId: string) => {
    setActiveAudioTrackId(trackId);
    const trackInfo = audioTracks.find(a => a.id === trackId);
    if (!trackInfo) return;

    if (trackInfo.type === 'hls' && hlsRef.current) {
      hlsRef.current.audioTrack = trackInfo.index;
    } else if (trackInfo.type === 'native' && videoRef.current) {
      const nativeAudioTracks = (videoRef.current as any).audioTracks;
      if (nativeAudioTracks) {
        for (let i = 0; i < nativeAudioTracks.length; i++) {
          nativeAudioTracks[i].enabled = (i === trackInfo.index);
        }
      }
    }
  };

  const handleSubtitleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let fileUrl = '';
    if (file.name.toLowerCase().endsWith('.srt')) {
      try {
        const text = await file.text();
        const vttText = ["WEBVTT", "", text.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2')].join("\n");
        const blob = new Blob([vttText], { type: 'text/vtt' });
        fileUrl = URL.createObjectURL(blob);
      } catch (err) {
        console.error("Failed to parse SRT", err);
        return;
      }
    } else {
      fileUrl = URL.createObjectURL(file);
    }

    setCustomTracks(prev => [...prev, { url: fileUrl, label: file.name }]);
    setTimeout(() => {
      refreshTracks();
    }, 100);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-black group touch-none flex flex-col"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className={cn("relative flex-1 w-full bg-black overflow-hidden flex items-center justify-center", !isFullscreen && "aspect-video")}>
        <video
          ref={videoRef}
          autoPlay
          className="w-full h-full object-contain"
          style={{ filter: `brightness(${brightness})` }}
          playsInline
        >
          {customTracks.map((tr, i) => (
            <track 
              key={i} 
              kind="subtitles" 
              src={tr.url} 
              label={tr.label} 
              srcLang="en"
              onLoad={refreshTracks} 
            />
          ))}
        </video>

        {/* Screen Overlay Indicators */}
        <AnimatePresence>
          {activeIndicator && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md text-white p-6 rounded-2xl pointer-events-none z-40"
            >
              {activeIndicator.type === 'volume' ? (
                activeIndicator.value > 0.5 ? <Volume2 className="w-10 h-10 mb-2" /> : 
                activeIndicator.value > 0 ? <Volume1 className="w-10 h-10 mb-2" /> : 
                <VolumeX className="w-10 h-10 mb-2" />
              ) : (
                <Sun className="w-10 h-10 mb-2" />
              )}
              
              <div className="w-32 h-2 bg-white/20 rounded-full mt-2 overflow-hidden">
                <div 
                  className={cn("h-full rounded-full transition-all duration-75", activeIndicator.type === 'volume' ? "bg-emerald-400" : "bg-amber-400")}
                  style={{ width: `${(activeIndicator.type === 'volume' ? activeIndicator.value : (activeIndicator.value - 0.1) / 1.9) * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium mt-2">
                {Math.round((activeIndicator.type === 'volume' ? activeIndicator.value : (activeIndicator.value - 0.1) / 1.9) * 100)}%
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls Overlay */}
      <div 
        className={cn(
          "video-controls p-4 transition-opacity duration-300 z-50 shrink-0",
          isFullscreen ? "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent pointer-events-none" : "w-full bg-slate-950/80 border-t border-slate-800 pointer-events-auto",
          (showControls || !playing || !isFullscreen) ? "opacity-100" : "opacity-0"
        )}
      >
        <div className={cn("pointer-events-auto", !isFullscreen && "w-full")}>
          {/* Progress Bar */}
          <div className="relative w-full h-1.5 group/progress cursor-pointer mb-4 flex items-center" >
            <div className="absolute inset-0 bg-white/20 rounded-full" />
            <div className="absolute inset-y-0 left-0 bg-white/40 rounded-full" style={{ width: `${(buffered / duration) * 100}%` }} />
            <div className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full" style={{ width: `${(currentTime / duration) * 100}%` }} />
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div 
              className="absolute h-3 w-3 bg-emerald-400 rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity -ml-1.5"
              style={{ left: `${(currentTime / duration) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <button onClick={() => advanceTime(-10)} className="text-white hover:text-emerald-400 transition-colors hidden sm:block" title="Rewind 10s">
                <Rewind className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>
              <button onClick={togglePlay} className="text-white hover:text-emerald-400 transition-colors">
                {playing ? <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />}
              </button>
              <button onClick={() => advanceTime(10)} className="text-white hover:text-emerald-400 transition-colors hidden sm:block" title="Forward 10s">
                <FastForward className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>
              
              <div className="flex items-center gap-1 sm:gap-2 group/vol relative">
                <button onClick={handleMuteToggle} className="text-white hover:text-emerald-400 transition-colors">
                  {muted || volume === 0 ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : volume > 0.5 ? <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume1 className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
                <div className="w-0 flex overflow-hidden group-hover/vol:w-16 sm:group-hover/vol:w-20 transition-all duration-300 ease-out items-center">
                   <input
                     type="range"
                     min={0}
                     max={1}
                     step={0.05}
                     value={muted ? 0 : volume}
                     onChange={(e) => {
                       const v = parseFloat(e.target.value);
                       setVolume(v);
                       if (v > 0) setMuted(false);
                       if (videoRef.current) videoRef.current.volume = v;
                     }}
                     className="w-full h-1 bg-white/30 rounded-full appearance-none accent-emerald-400 cursor-pointer"
                   />
                </div>
              </div>
              
              <div className="text-white/90 text-xs sm:text-sm font-medium font-mono">
                {formatTime(currentTime)} <span className="text-white/40 mx-0.5 sm:mx-1">/</span> {formatTime(duration)}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 relative">
              
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="text-white hover:text-emerald-400 transition-colors"
                title="Download Stream"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
              </a>

              <button 
                onClick={() => setShowSettings(!showSettings)}
                className={cn("text-white transition-colors duration-300", showSettings ? "text-emerald-400 rotate-90" : "hover:text-emerald-400")}
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button onClick={toggleFullscreen} className="text-white hover:text-emerald-400 transition-colors">
                {isFullscreen ? <Minimize className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>

              {/* Settings Menu Popup */}
              <AnimatePresence>
                {showSettings && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute bottom-12 right-0 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-xl p-2 w-64 shadow-2xl overflow-hidden z-50 text-white"
                  >
                    <div className="mb-2 px-3 py-2 border-b border-white/10">
                      <span className="text-xs font-semibold text-white/50 tracking-wider uppercase">Audio Tracks</span>
                    </div>
                    {audioTracks.length > 0 ? (
                      <div className="flex flex-col max-h-40 overflow-y-auto mb-2">
                        {audioTracks.map((track) => (
                          <button 
                            key={track.id}
                            onClick={() => changeAudioTrack(track.id)}
                            className={cn("text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center justify-between", activeAudioTrackId === track.id ? "bg-emerald-500/20 text-emerald-300" : "hover:bg-white/10")}
                          >
                            <span className="truncate pr-4">{track.label}</span>
                            {activeAudioTrackId === track.id && <Check className="w-4 h-4" />}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3 py-4 text-xs text-center text-white/50 bg-white/5 rounded-md mx-2 mb-2">
                        No additional tracks available
                      </div>
                    )}
                    
                    <div className="mb-2 px-3 py-2 border-b border-t border-white/10">
                      <span className="text-xs font-semibold text-white/50 tracking-wider uppercase">Subtitles</span>
                    </div>
                    {subtitles.length > 0 ? (
                      <div className="flex flex-col max-h-40 overflow-y-auto">
                        <button 
                          onClick={() => changeSubtitle('off')}
                          className={cn("text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center justify-between", activeSubtitleId === 'off' ? "bg-emerald-500/20 text-emerald-300" : "hover:bg-white/10")}
                        >
                          Off
                          {activeSubtitleId === 'off' && <Check className="w-4 h-4" />}
                        </button>
                        {subtitles.map((track) => (
                          <button 
                            key={track.id}
                            onClick={() => changeSubtitle(track.id)}
                            className={cn("text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center justify-between", activeSubtitleId === track.id ? "bg-emerald-500/20 text-emerald-300" : "hover:bg-white/10")}
                          >
                            <span className="truncate pr-4">{track.label}</span>
                            {activeSubtitleId === track.id && <Check className="w-4 h-4" />}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3 py-4 text-xs text-center text-white/50 bg-white/5 rounded-md mx-2 mb-2">
                        No subtitles available
                      </div>
                    )}
                    <div className="mt-2 pt-2 border-t border-white/10 px-2 pb-2">
                      <label className="flex items-center gap-2 px-2 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white rounded-md cursor-pointer transition-colors">
                        <FileUp className="w-4 h-4" /> Load Subtitle (VTT/SRT)
                        <input type="file" accept=".vtt,.srt" className="hidden" onChange={handleSubtitleUpload} />
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
