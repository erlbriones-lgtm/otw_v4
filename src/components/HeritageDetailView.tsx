import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Sparkles, 
  CheckCircle, 
  MessageSquare, 
  Volume2, 
  VolumeX,
  Play, 
  Pause,
  Compass,
  FileText
} from "lucide-react";
import { DetailedHeritage } from "../data/heritageDetails";

interface HeritageDetailViewProps {
  heritage: DetailedHeritage;
  onBack: () => void;
}

export default function HeritageDetailView({ heritage, onBack }: HeritageDetailViewProps) {
  const [activeImage, setActiveImage] = useState<string>(heritage.mainImage);
  const [activeTab, setActiveTab] = useState<"history" | "trivia" | "visit">("history");
  
  // Audio Tour Mock Player State
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [audioPlaybackProgress, setAudioPlaybackProgress] = useState(0);

  // Sync active image when landmark changes
  useEffect(() => {
    setActiveImage(heritage.mainImage);
    setIsAudioPlaying(false);
    setAudioPlaybackProgress(0);
  }, [heritage]);

  // Audio Progress Simulator effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAudioPlaying) {
      interval = setInterval(() => {
        setAudioPlaybackProgress((prev) => {
          if (prev >= 100) {
            setIsAudioPlaying(false);
            return 0;
          }
          return prev + 1.2;
        });
      }, 300);
    }
    return () => clearInterval(interval);
  }, [isAudioPlaying]);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-12 pt-32 pb-24 text-left" id="heritage-detail-view-container">
      {/* Back Control */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all font-mono text-xs uppercase tracking-wider mb-8 cursor-pointer active:scale-95"
      >
        <ArrowLeft className="w-4 h-4 text-[#ff5722]" /> Back to Exploration
      </button>

      {/* Top Title Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
        <div className="lg:col-span-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#ff5722]/15 text-[#ffaa00] border border-[#ff5722]/30 rounded-full font-mono text-[10px] uppercase tracking-widest font-extrabold mb-4">
            <Compass className="w-3.5 h-3.5 text-[#ffaa00] animate-spin-slow" /> {heritage.category}
          </span>
          <h1 className="font-display font-black text-white text-3xl sm:text-5xl md:text-6xl tracking-tight leading-none mb-4">
            {heritage.title}
          </h1>
          <p className="text-purple-100/95 text-base sm:text-lg font-serif italic max-w-2xl leading-relaxed">
            "{heritage.tagline}"
          </p>
        </div>
      </div>

      {/* Grid: 2-Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Interactive Corresponding Images Gallery (lg:col-span-6) */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="relative h-[320px] sm:h-[420px] rounded-3xl overflow-hidden border border-white/10 bg-black/20 flex items-center justify-center">
            {/* Background Image Layer */}
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={activeImage}
                alt={heritage.title}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

            {/* Micro Coordinates Badge */}
            <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-[#120024]/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
              <MapPin className="w-3.5 h-3.5 text-[#ff5722] fill-[#ff5722]/10" />
              <span className="text-[10px] font-mono tracking-wider font-extrabold text-white">
                {heritage.coordinates}
              </span>
            </div>
          </div>

          {/* Corresponding Photos Carousel Thumbnails Row */}
          <div>
            <span className="text-[10px] font-mono text-[#faf6ef]/40 uppercase tracking-widest font-extrabold block mb-2.5">
              Available Site Exhibits ({heritage.images.length})
            </span>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {heritage.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImage === img ? "border-[#ffaa00] scale-[1.03]" : "border-white/10 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`${heritage.title} angle ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Music Site Audio Guide Panel */}
          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col gap-4 relative overflow-hidden mt-2">
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-[#ffaa00]/10 blur-xl pointer-events-none" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#ff5722]/20 flex items-center justify-center text-[#ff5722]">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-sans font-black text-white text-sm">Site Audio Guide Tour</h4>
                  <p className="text-[11px] text-purple-100/60 font-medium">Spoken details of {heritage.district}</p>
                </div>
              </div>

              {/* Mute and playback trigger buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsAudioMuted(!isAudioMuted)}
                  className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                >
                  {isAudioMuted ? <VolumeX className="w-4 h-4 text-purple-200/50" /> : <Volume2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setIsAudioPlaying(!isAudioPlaying)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-mono font-bold tracking-wider rounded-xl flex items-center gap-1.5 border border-white/10 cursor-pointer"
                >
                  {isAudioPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-white" /> PAUSE
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-white translate-x-0.5" /> PLAY
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Custom Interactive Spectrometer during mock audio playing */}
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-white/10 h-1.5 rounded-full overflow-hidden relative">
                <div 
                  className="h-full bg-gradient-to-r from-[#ff5722] to-[#ffaa00] transition-all duration-300"
                  style={{ width: `${audioPlaybackProgress}%` }}
                />
              </div>
              <span className="font-mono text-[9px] text-[#faf6ef]/40 w-8 text-right">
                {Math.floor(audioPlaybackProgress / 20)}:{(Math.floor(audioPlaybackProgress % 20)).toString().padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: In-depth Heritage Records (lg:col-span-6) */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Bento Panel: Historic Key Facts */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#ff5722]/5 border border-[#ff5722]/15 text-left">
              <Calendar className="w-5 h-5 text-[#ff5722] mb-2" />
              <span className="font-mono text-[10px] text-[#faf6ef]/40 uppercase tracking-widest font-extrabold block">YEAR ANCHORED</span>
              <span className="text-white text-base sm:text-lg font-sans font-black mt-1 block">
                {heritage.yearEstablished}
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[#ffaa00]/5 border border-[#ffaa00]/15 text-left">
              <MapPin className="w-5 h-5 text-[#ffaa00] mb-2" />
              <span className="font-mono text-[10px] text-[#faf6ef]/40 uppercase tracking-widest font-extrabold block">DISTRICT REGION</span>
              <span className="text-white text-base sm:text-lg font-sans font-black mt-1 block">
                {heritage.district}
              </span>
            </div>
          </div>

          {/* Interactive Tabbed Panel with historical records, visitor guides, etc */}
          <div className="bg-white/5 rounded-3xl border border-white/10 overflow-hidden shadow-xl flex flex-col">
            <div className="flex border-b border-white/10 bg-white/[0.02]" id="details-tabs-row">
              <button
                onClick={() => setActiveTab("history")}
                className={`flex-1 py-4 text-xs sm:text-sm font-mono tracking-widest uppercase font-extrabold border-b-2 transition-all cursor-pointer ${
                  activeTab === "history" 
                    ? "border-[#ff5722] text-[#ff5722] bg-white/[0.02]" 
                    : "border-transparent text-white/50 hover:text-white"
                }`}
              >
                Historical Records
              </button>
              <button
                onClick={() => setActiveTab("trivia")}
                className={`flex-1 py-4 text-xs sm:text-sm font-mono tracking-widest uppercase font-extrabold border-b-2 transition-all cursor-pointer ${
                  activeTab === "trivia" 
                    ? "border-[#ff5722] text-[#ff5722] bg-white/[0.02]" 
                    : "border-transparent text-white/50 hover:text-white"
                }`}
              >
                Cultural Assets
              </button>
              <button
                onClick={() => setActiveTab("visit")}
                className={`flex-1 py-4 text-xs sm:text-sm font-mono tracking-widest uppercase font-extrabold border-b-2 transition-all cursor-pointer ${
                  activeTab === "visit" 
                    ? "border-[#ff5722] text-[#ff5722] bg-white/[0.02]" 
                    : "border-transparent text-white/50 hover:text-white"
                }`}
              >
                Traveler Guide
              </button>
            </div>

            <div className="p-6 sm:p-8 text-left">
              {activeTab === "history" && (
                <div className="space-y-4 animate-fade-in">
                  <h4 className="font-sans font-black text-white text-lg flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#ffaa00]" /> Chronicles Summary
                  </h4>
                  <p className="text-purple-100/90 text-sm leading-relaxed font-sans font-medium">
                    {heritage.description}
                  </p>
                  <p className="text-purple-100/70 text-xs sm:text-sm leading-relaxed font-sans">
                    {heritage.longHistory}
                  </p>
                </div>
              )}

              {activeTab === "trivia" && (
                <div className="space-y-5 animate-fade-in">
                  <h4 className="font-sans font-black text-white text-lg flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#ffaa00]" /> Key Architectural &amp; Cultural Elements
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {heritage.facts.map((fact, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white/5 border border-white/5 text-left">
                        <span className="text-[10px] font-mono text-purple-200/50 block font-bold uppercase">{fact.label}</span>
                        <span className="text-white text-xs sm:text-sm font-sans font-semibold mt-0.5 block">{fact.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 mt-4">
                    <span className="text-[10px] font-mono text-purple-200/50 uppercase block font-bold">HERITAGE VALOR HIGHLIGHTS</span>
                    <ul className="space-y-1.5 pl-1 text-xs text-purple-100/80">
                      {heritage.heritageHighlights.map((highlight, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <CheckCircle className="w-3.5 h-3.5 text-[#ffaa00] shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === "visit" && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <h4 className="font-sans font-black text-white text-sm uppercase text-[#ffaa00]">Visiting &amp; Heritage Etiquette</h4>
                    <p className="text-purple-100/60 text-[11px] mt-0.5">Please observe proper manners when checking physical spots</p>
                  </div>

                  <div className="bg-[#ffaa00]/5 border border-[#ffaa00]/15 p-4 rounded-xl text-xs text-purple-100/80 space-y-2">
                    {heritage.culturalGuidelines.map((g, idx) => (
                      <div key={idx} className="flex gap-2.5 items-start">
                        <span className="text-[#ffaa00] font-mono text-xs">0{idx + 1}.</span>
                        <span>{g}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/5 pt-4">
                    <span className="text-[10px] font-mono text-purple-100/50 uppercase block font-bold">TRAVELER PLANNING INSIGHTS</span>
                    <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed mt-1.5">
                      {heritage.travelTips}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>



        </div>

      </div>
    </div>
  );
}
