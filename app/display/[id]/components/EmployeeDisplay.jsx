"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Monitor, Wifi, WifiOff, Clock, ArrowLeft, Radio } from 'lucide-react';
import { useScreenById, useHeartbeat } from '@/hooks/useScreens';

export const EmployeeDisplay = () => {
  const params = useParams();
  const screenId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [currentTime, setCurrentTime] = useState(new Date());

  const { data: screen, isLoading } = useScreenById(screenId || '');
  const heartbeatMutation = useHeartbeat();

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Heartbeat: mark screen online periodically (must be declared before any early returns)
  useEffect(() => {
    if (!screenId) return;
    heartbeatMutation.mutate({ screenId, status: 'online' });
    const interval = setInterval(() => {
      heartbeatMutation.mutate({ screenId, status: 'online' });
    }, 30_000);
    return () => clearInterval(interval);
  }, [screenId]);

  // Restore persisted sound preference
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    if (!screenId) return;
    try {
      const pref = localStorage.getItem(`display_sound_${screenId}`);
      if (pref === 'on') setMuted(false);
    } catch {}
  }, [screenId]);

  const getVideoEmbedUrl = (url, isLive = false) => {
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1].split('&')[0];
      const liveParams = isLive 
        ? `autoplay=1&mute=${muted ? 1 : 0}&controls=0&modestbranding=1&rel=0&enablejsapi=1&playsinline=1`
        : `autoplay=1&mute=${muted ? 1 : 0}&loop=1&controls=0&modestbranding=1&rel=0&playlist=${videoId}&enablejsapi=1&playsinline=1`;
      return `https://www.youtube.com/embed/${videoId}?${liveParams}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1].split('?')[0];
      const liveParams = isLive 
        ? `autoplay=1&mute=${muted ? 1 : 0}&controls=0&modestbranding=1&rel=0&enablejsapi=1&playsinline=1`
        : `autoplay=1&mute=${muted ? 1 : 0}&loop=1&controls=0&modestbranding=1&rel=0&playlist=${videoId}&enablejsapi=1&playsinline=1`;
      return `https://www.youtube.com/embed/${videoId}?${liveParams}`;
    }
    return url;
  };

  const enableSound = () => {
    setMuted(false);
    try {
      if (screenId) localStorage.setItem(`display_sound_${screenId}`, 'on');
    } catch {}
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-center">
          <Monitor className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Loading display...</p>
        </div>
      </div>
    );
  }

  if (!screen) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-96 border rounded p-8 text-center bg-black/20">
          <Monitor className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Screen Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The screen ID "{screenId}" is not registered in the system.
          </p>
          <p className="text-sm text-muted-foreground">
            Please contact your administrator to configure this display.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Back button */}
      <div className="absolute top-4 left-4 z-20">
        <Link href="/" className="bg-background/80 backdrop-blur text-foreground border rounded px-3 py-1 inline-flex items-center text-sm">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Home
        </Link>
      </div>

      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-black/50 backdrop-blur-sm p-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              <span className="font-medium">{screen.name}</span>
            </div>
            <div className="flex items-center gap-2">
              {screen.status === 'online' ? (
                <Wifi className="h-4 w-4 text-success" />
              ) : (
                <WifiOff className="h-4 w-4 text-destructive" />
              )}
              <span className="text-sm capitalize">{screen.status}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-lg font-mono">
                {currentTime.toLocaleTimeString()}
              </div>
              <div className="text-sm text-gray-300">
                {currentTime.toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-20 h-screen">
        {screen?.isLive && screen?.liveUrl ? (
          <div className="h-full">
            <iframe
              key={`live-${muted ? 'm' : 'u'}`}
              src={getVideoEmbedUrl(screen.liveUrl, true)}
              title="Live Stream Display"
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            {muted && (
              <button
                onClick={enableSound}
                className="absolute top-24 right-4 z-20 bg-white/80 text-black px-3 py-1 rounded"
              >
                Enable Sound
              </button>
            )}
            
            
            {/* Live Stream Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-red-900/80 to-transparent p-6">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-2 bg-red-500 px-2 py-1 rounded">
                  <Radio className="h-4 w-4 animate-pulse" />
                  <span className="text-sm font-bold">LIVE</span>
                </div>
                <h2 className="text-2xl font-bold">YouTube Live Stream</h2>
              </div>
              <div className="flex items-center gap-4 text-gray-300">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Started: {new Date(screen.lastSeen).toLocaleTimeString()}
                </span>
                <span className="text-sm">
                  Stream URL: {screen.liveUrl}
                </span>
              </div>
            </div>
          </div>
        ) : screen?.videoUrl ? (
          <div className="h-full">
            <iframe
              key={`vid-${muted ? 'm' : 'u'}`}
              src={getVideoEmbedUrl(screen.videoUrl, false)}
              title="Video Display"
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            {muted && (
              <button
                onClick={enableSound}
                className="absolute top-24 right-4 z-20 bg-white/80 text-black px-3 py-1 rounded"
              >
                Enable Sound
              </button>
            )}
            
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
              <h2 className="text-2xl font-bold mb-2">Now Playing</h2>
              <div className="flex items-center gap-4 text-gray-300">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  Started: {new Date(screen.lastSeen).toLocaleTimeString()}
                </span>
                <span className="text-sm break-all">{screen.videoUrl}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-32 h-32 border-4 border-dashed border-gray-600 rounded-full flex items-center justify-center mx-auto mb-8">
                <Monitor className="h-16 w-16 text-gray-600" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Ready to Display</h2>
              <p className="text-xl text-gray-400 mb-2">
                Waiting for content assignment...
              </p>
              <p className="text-gray-500">
                Screen ID: {screen.id}
              </p>
              
              {/* Animated dots */}
              <div className="flex justify-center gap-2 mt-8">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-3 h-3 bg-primary rounded-full animate-pulse"
                    style={{
                      animationDelay: `${i * 0.2}s`,
                      animationDuration: '1.5s'
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 bg-black/30 backdrop-blur-sm p-2 text-center text-sm text-gray-400">
        Powered by YouTube Video Portal System • Last updated: {new Date(screen.lastSeen).toLocaleString()}
      </div>
    </div>
  );
};