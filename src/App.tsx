import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  Image as ImageIcon, 
  Music, 
  Video as VideoIcon, 
  Mic, 
  Sparkles, 
  Send, 
  Brain, 
  History,
  Settings as SettingsIcon,
  LayoutDashboard,
  Tv,
  Info,
  Loader2,
  Volume2,
  Type as TypeIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { StreamPlayer } from '@/components/StreamPlayer';
import { generateText, generateImage, generateMusic, generateVideo, transcribeAudio } from '@/lib/gemini';
import { startRecording, stopRecording } from '@/lib/audio';
import { cn } from '@/lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = useState('player');
  const [streamUrl, setStreamUrl] = useState('https://mangolive.onelink.me/3wSM/qyt20xp8');
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', content: string, type?: 'text' | 'image' | 'video' | 'audio' | 'music' }[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingMode, setThinkingMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleVoiceInput = async () => {
    if (!isRecording) {
      try {
        const recorder = await startRecording();
        mediaRecorderRef.current = recorder;
        recorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Failed to start recording", err);
      }
    } else {
      if (mediaRecorderRef.current) {
        setIsRecording(false);
        const { base64 } = await stopRecording(mediaRecorderRef.current);
        setIsLoading(true);
        try {
          const transcription = await transcribeAudio(base64, 'audio/webm');
          if (transcription) {
            setChatInput(transcription);
          }
        } catch (err) {
          console.error("Transcription failed", err);
        } finally {
          setIsLoading(false);
        }
      }
    }
  };

  const handleSend = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const response = await generateText(userMsg, thinkingMode);
      setChatHistory(prev => [...prev, { role: 'ai', content: response || 'No response' }]);
    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { role: 'ai', content: 'Error: ' + (error as Error).message }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async (type: 'image' | 'video' | 'music') => {
    if (!chatInput.trim()) return;
    
    const prompt = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: `Generate ${type}: ${prompt}` }]);
    setIsLoading(true);

    try {
      let result;
      if (type === 'image') result = await generateImage(prompt);
      if (type === 'video') result = await generateVideo(prompt);
      if (type === 'music') result = await generateMusic(prompt);

      if (result) {
        setChatHistory(prev => [...prev, { 
          role: 'ai', 
          content: result, 
          type: type 
        }]);
      }
    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { role: 'ai', content: 'Error: ' + (error as Error).message }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-[#09090b] text-zinc-100 font-sans overflow-hidden">
        {/* Sidebar */}
        <aside className="w-16 md:w-64 border-r border-zinc-800 flex flex-col bg-zinc-950/50 backdrop-blur-xl">
          <div className="p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg hidden md:block tracking-tight">Mango AI</span>
          </div>
          
          <nav className="flex-1 p-2 space-y-1">
            <SidebarItem 
              icon={<Tv className="w-5 h-5" />} 
              label="Stream Player" 
              active={activeTab === 'player'} 
              onClick={() => setActiveTab('player')} 
            />
            <SidebarItem 
              icon={<MessageSquare className="w-5 h-5" />} 
              label="AI Chat" 
              active={activeTab === 'chat'} 
              onClick={() => setActiveTab('chat')} 
            />
            <SidebarItem 
              icon={<ImageIcon className="w-5 h-5" />} 
              label="Image Lab" 
              active={activeTab === 'image'} 
              onClick={() => setActiveTab('image')} 
            />
            <SidebarItem 
              icon={<VideoIcon className="w-5 h-5" />} 
              label="Video Studio" 
              active={activeTab === 'video'} 
              onClick={() => setActiveTab('video')} 
            />
            <SidebarItem 
              icon={<Music className="w-5 h-5" />} 
              label="Music Gen" 
              active={activeTab === 'music'} 
              onClick={() => setActiveTab('music')} 
            />
          </nav>

          <div className="p-4 border-t border-zinc-800">
            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-900 cursor-pointer transition-colors">
              <div className="w-8 h-8 rounded-full bg-zinc-800 overflow-hidden">
                <img src="https://picsum.photos/seed/user/32/32" alt="avatar" referrerPolicy="no-referrer" />
              </div>
              <div className="hidden md:block overflow-hidden">
                <p className="text-sm font-medium truncate">User Account</p>
                <p className="text-xs text-zinc-500 truncate">laptoprazif@gmail.com</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col relative overflow-hidden">
          {/* Header */}
          <header className="h-14 border-bottom border-zinc-800 flex items-center justify-between px-6 bg-zinc-950/20 backdrop-blur-md z-10">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-widest">
                {activeTab.replace('-', ' ')}
              </h2>
              <Separator orientation="vertical" className="h-4 bg-zinc-800" />
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 text-[10px]">
                  SYSTEM ONLINE
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className={cn("w-8 h-8", thinkingMode ? "text-orange-500" : "text-zinc-500")}
                    onClick={() => setThinkingMode(!thinkingMode)}
                  >
                    <Brain className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Toggle High Thinking Mode (Pro 3.1)</p>
                </TooltipContent>
              </Tooltip>
              <Button variant="ghost" size="icon" className="w-8 h-8 text-zinc-500">
                <SettingsIcon className="w-4 h-4" />
              </Button>
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'player' && (
                <motion.div 
                  key="player"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="max-w-5xl mx-auto space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-3xl font-bold tracking-tight">Live Stream Explorer</h1>
                      <p className="text-zinc-500">Watch and interact with live content from Mango Live.</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input 
                        value={streamUrl} 
                        onChange={(e) => setStreamUrl(e.target.value)}
                        className="w-64 bg-zinc-900 border-zinc-800"
                        placeholder="Enter stream URL..."
                      />
                      <Button variant="secondary">Load</Button>
                    </div>
                  </div>

                  <StreamPlayer url={streamUrl} className="w-full shadow-2xl shadow-black/50" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FeatureCard 
                      icon={<Brain className="text-orange-500" />}
                      title="AI Analysis"
                      description="Let Gemini analyze the stream content in real-time."
                    />
                    <FeatureCard 
                      icon={<Mic className="text-blue-500" />}
                      title="Voice Interaction"
                      description="Talk to the stream using Live API voice commands."
                    />
                    <FeatureCard 
                      icon={<History className="text-purple-500" />}
                      title="Stream History"
                      description="View your recently watched streams and highlights."
                    />
                  </div>
                </motion.div>
              )}

              {activeTab !== 'player' && (
                <motion.div 
                  key="ai-tools"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="h-full flex flex-col max-w-4xl mx-auto"
                >
                  <Card className="flex-1 flex flex-col bg-zinc-900/50 border-zinc-800 overflow-hidden">
                    <CardHeader className="border-b border-zinc-800 py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {activeTab === 'chat' && <MessageSquare className="w-5 h-5 text-blue-500" />}
                            {activeTab === 'image' && <ImageIcon className="w-5 h-5 text-green-500" />}
                            {activeTab === 'video' && <VideoIcon className="w-5 h-5 text-red-500" />}
                            {activeTab === 'music' && <Music className="w-5 h-5 text-purple-500" />}
                            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Studio
                          </CardTitle>
                          <CardDescription>Powered by Gemini 3.1 & Lyria</CardDescription>
                        </div>
                        {thinkingMode && (
                          <Badge variant="secondary" className="bg-orange-500/10 text-orange-500 border-orange-500/20">
                            Thinking Mode Active
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    
                    <CardContent className="flex-1 overflow-hidden p-0 flex flex-col">
                      <ScrollArea className="flex-1 p-6" ref={scrollRef}>
                        <div className="space-y-6">
                          {chatHistory.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20">
                              <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center">
                                <Sparkles className="w-8 h-8 text-zinc-600" />
                              </div>
                              <div className="max-w-xs">
                                <h3 className="text-zinc-300 font-medium">Ready to Create?</h3>
                                <p className="text-zinc-500 text-sm">Ask Gemini to generate content, analyze streams, or just chat.</p>
                              </div>
                            </div>
                          )}
                          {chatHistory.map((msg, i) => (
                            <div key={i} className={cn("flex", msg.role === 'user' ? "justify-end" : "justify-start")}>
                              <div className={cn(
                                "max-w-[80%] rounded-2xl p-4",
                                msg.role === 'user' ? "bg-zinc-100 text-zinc-900" : "bg-zinc-800 text-zinc-100"
                              )}>
                                {msg.type === 'image' && msg.content ? (
                                  <img src={msg.content} alt="Generated" className="rounded-lg max-w-full h-auto" referrerPolicy="no-referrer" />
                                ) : msg.type === 'video' && msg.content ? (
                                  <video src={msg.content} controls className="rounded-lg max-w-full" />
                                ) : msg.type === 'audio' && msg.content ? (
                                  <audio src={msg.content} controls className="w-full" />
                                ) : (
                                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                )}
                              </div>
                            </div>
                          ))}
                          {isLoading && (
                            <div className="flex justify-start">
                              <div className="bg-zinc-800 rounded-2xl p-4 flex items-center gap-3">
                                <Loader2 className="w-4 h-4 animate-spin text-zinc-500" />
                                <span className="text-sm text-zinc-500">Gemini is thinking...</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </ScrollArea>

                      <div className="p-4 bg-zinc-950/50 border-t border-zinc-800">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Input 
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && (activeTab === 'chat' ? handleSend() : handleGenerate(activeTab as any))}
                              placeholder={
                                activeTab === 'chat' ? "Ask anything..." : 
                                activeTab === 'image' ? "Describe an image to generate..." :
                                activeTab === 'video' ? "Describe a video scene..." :
                                "Describe the music style..."
                              }
                              className="bg-zinc-900 border-zinc-800 pr-10"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className={cn("w-6 h-6", isRecording ? "text-red-500 animate-pulse" : "text-zinc-500 hover:text-zinc-100")}
                                    onClick={handleVoiceInput}
                                  >
                                    <Mic className="w-4 h-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{isRecording ? "Stop Recording" : "Voice Input (Live API)"}</TooltipContent>
                              </Tooltip>
                            </div>
                          </div>
                          <Button 
                            onClick={() => activeTab === 'chat' ? handleSend() : handleGenerate(activeTab as any)}
                            disabled={isLoading || !chatInput.trim()}
                            className="bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                          >
                            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group",
        active ? "bg-zinc-100 text-zinc-900 shadow-lg" : "text-zinc-500 hover:bg-zinc-900 hover:text-zinc-100"
      )}
    >
      <div className={cn("transition-transform group-active:scale-90", active ? "text-zinc-900" : "text-zinc-500 group-hover:text-zinc-100")}>
        {icon}
      </div>
      <span className="text-sm font-medium hidden md:block">{label}</span>
      {active && <motion.div layoutId="active-pill" className="ml-auto w-1 h-4 bg-zinc-900 rounded-full hidden md:block" />}
    </button>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="bg-zinc-900/30 border-zinc-800 hover:bg-zinc-900/50 transition-colors cursor-pointer group">
      <CardContent className="p-4 space-y-2">
        <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <h4 className="font-medium text-zinc-200">{title}</h4>
        <p className="text-xs text-zinc-500 leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}
