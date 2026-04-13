import React, { useState } from 'react';
import ReactPlayerOriginal from 'react-player';
const ReactPlayer = ReactPlayerOriginal as any;
import { Maximize2, Minimize2, Play, Pause, Volume2, VolumeX, Settings, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StreamPlayerProps {
  url: string;
  className?: string;
}

export function StreamPlayer({ url, className }: StreamPlayerProps) {
  const [playing, setPlaying] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [useIframe, setUseIframe] = useState(true);

  const toggleFullscreen = () => {
    const element = document.getElementById('player-container');
    if (!isFullscreen) {
      if (element?.requestFullscreen) {
        element.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  return (
    <Card id="player-container" className={cn("relative overflow-hidden bg-black border-zinc-800 group", className)}>
      {useIframe ? (
        <div className="w-full h-full aspect-video bg-zinc-900 flex items-center justify-center relative">
          <iframe 
            src={url} 
            className="w-full h-full border-0"
            allow="autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button 
              variant="secondary" 
              size="sm" 
              className="bg-black/50 backdrop-blur-md border-zinc-700 text-white hover:bg-black/70"
              onClick={() => setUseIframe(false)}
            >
              Switch to Native Player
            </Button>
          </div>
        </div>
      ) : (
        <div className="relative aspect-video bg-black">
          <ReactPlayer
            url={url}
            width="100%"
            height="100%"
            playing={playing}
            volume={volume}
            muted={muted}
            onEnded={() => setPlaying(false)}
          />
          
          {/* Custom Controls */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4 gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => setPlaying(!playing)}>
                  {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                </Button>
                
                <div className="flex items-center gap-2 group/vol">
                  <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => setMuted(!muted)}>
                    {muted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </Button>
                  <div className="w-0 group-hover/vol:w-24 overflow-hidden transition-all duration-300">
                    <Slider 
                      value={[muted ? 0 : volume * 100]} 
                      max={100} 
                      onValueChange={(v) => {
                        setVolume(v[0] / 100);
                        setMuted(false);
                      }}
                      className="w-24"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20 animate-pulse">
                  LIVE
                </Badge>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => setUseIframe(true)}>
                  <Settings className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={toggleFullscreen}>
                  {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Bar */}
      <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between">
        <div className="flex flex-col">
          <h3 className="text-zinc-100 font-medium flex items-center gap-2">
            Mango Live Stream
            <ExternalLink className="w-3 h-3 text-zinc-500" />
          </h3>
          <p className="text-zinc-500 text-xs truncate max-w-[300px]">{url}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1,2,3].map(i => (
              <div key={i} className="w-6 h-6 rounded-full border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center overflow-hidden">
                <img src={`https://picsum.photos/seed/user${i}/32/32`} alt="user" referrerPolicy="no-referrer" />
              </div>
            ))}
          </div>
          <span className="text-zinc-400 text-xs font-mono">1.2k watching</span>
        </div>
      </div>
    </Card>
  );
}
