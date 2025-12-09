'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useAudio } from '@/contexts/AudioProvider';
import { AudioTrack } from '@/types/audio';
import { voices as staticVoices } from '@/lib/voices';
import {
  Settings, Check, Search, Play, Pause,
  Zap, Globe, X, Loader2, Mic,
  Volume2, Gauge, Activity, Sparkles, Smile, Frown, AlertCircle, Meh,
  Wand2, ChevronUp, Music2, Info, User
} from 'lucide-react';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

// --- Types ---
interface UserData {
  id: string;
  name: string;
  email: string;
  credits: number;
  plan?: string;
}

interface ClonedVoice {
  id: string;
  voiceId: string;
  name: string;
  status: string;
}

interface VoiceUI {
  id: string;
  name: string;
  description: string;
  avatar?: string;
  isPremium?: boolean;
  isCloned?: boolean;
  previewUrl?: string;
}

interface HistoryItem {
  id: string;
  text: string;
  voiceId: string;
  emotion: string;
  language: string;
  characterCount: number;
  audioUrl: string;
  status: string;
  createdAt: string;
}

interface StudioParams {
  text: string;
  voice_id: string;
  emotion: string;
  speed: number;
  pitch: number;
  volume: number;
  language: string;
  model: string;
  language_boost: boolean;
  english_normalization: boolean;
}

// UI State Tipi
type ViewState = 'main' | 'settings' | 'voice_select' | 'history';

// --- Modern UI Components ---

const ModernSlider = ({ value, min, max, step, onChange, icon: Icon, label, formatValue }: any) => (
  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
    <div className="flex justify-between items-center mb-3">
      <div className="flex items-center gap-2 text-slate-600 font-medium text-sm">
        <Icon className="w-4 h-4 text-indigo-500" />
        {label}
      </div>
      <span className="bg-white px-2 py-1 rounded-md text-xs font-bold text-slate-700 shadow-sm border border-slate-100 min-w-[3rem] text-center">
        {formatValue(value)}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500 transition-all"
    />
  </div>
);

const GridSelector = ({ options, value, onChange, label }: any) => (
  <div className="space-y-2">
    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">{label}</label>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {options.map((opt: any) => {
        const isActive = value === opt.value;
        const Icon = opt.Icon;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all duration-200 ${
              isActive 
              ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-200 transform scale-[1.02]' 
              : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50'
            }`}
          >
            {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-100' : 'text-slate-400'}`} />}
            <span className="truncate">{opt.label}</span>
          </button>
        )
      })}
    </div>
  </div>
);

export default function StudioPage() {
  const { data: session } = useSession();
  const { controls } = useAudio(); // Gerçek Audio Provider
  const [userData, setUserData] = useState<UserData | null>(null);
  
  // --- Functional State ---
  const [clonedVoices, setClonedVoices] = useState<ClonedVoice[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [isLoadingVoices, setIsLoadingVoices] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // --- History State ---
  const [histories, setHistories] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  
  // --- UI State ---
  const [activeMobileSheet, setActiveMobileSheet] = useState<ViewState | null>(null);
  const [activeTab, setActiveTab] = useState<'settings' | 'history'>('settings');
  const [voiceSearch, setVoiceSearch] = useState('');
  const [previewPlaying, setPreviewPlaying] = useState<string | null>(null);
  const [desktopVoiceModal, setDesktopVoiceModal] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // --- Parameters State ---
  const [studioParams, setStudioParams] = useState<StudioParams>({
    text: '',
    voice_id: 'English_Trustworth_Man', // Varsayılan ID, listede yoksa ilkini seçecek logic aşağıda var
    emotion: 'neutral',
    speed: 1.0,
    pitch: 0,
    volume: 1.0,
    language: 'Turkish', // API'ye gidecek varsayılan değer
    model: 'speech-2.6-hd',
    language_boost: true,
    english_normalization: false
  });

  // --- Constants ---
  const emotions = [
    { value: 'neutral', label: 'Doğal', Icon: Meh },
    { value: 'happy', label: 'Mutlu', Icon: Smile },
    { value: 'sad', label: 'Üzgün', Icon: Frown },
    { value: 'angry', label: 'Kızgın', Icon: AlertCircle },
    { value: 'fearful', label: 'Korkulu', Icon: Activity },
    { value: 'surprised', label: 'Şaşkın', Icon: Zap },
  ];

  // API'ye 'value' gider ('Turkish'), Kullanıcıya 'label' görünür ('Türkçe')
  const languages = [
    { value: 'Turkish', label: 'Türkçe' },
    { value: 'English', label: 'İngilizce' },
    { value: 'German', label: 'Almanca' },
    { value: 'French', label: 'Fransızca' },
    { value: 'Spanish', label: 'İspanyolca' },
    { value: 'Italian', label: 'İtalyanca' },
    { value: 'Portuguese', label: 'Portekizce' },
    { value: 'Russian', label: 'Rusça' },
    { value: 'Japanese', label: 'Japonca' },
  ];

  // Duygu çevirileri
  const emotionNames: {[key: string]: string} = {
    'neutral': 'Doğal', 'happy': 'Mutlu', 'sad': 'Üzgün', 'angry': 'Kızgın',
    'fearful': 'Korkulu', 'calm': 'Sakin', 'disgusted': 'Tiksinmiş',
    'surprised': 'Şaşkın', 'fluent': 'Akıcı', 'wise': 'Bilge',
    'diligent': 'Çalışkan', 'expressive': 'Etkileyici', 'radiant': 'Işıltılı'
  };

  // --- Data Fetching (Gerçek API Çağrıları) ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await fetch('/api/user');
        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData.success && userData.user) setUserData(userData.user);
        }

        const voicesRes = await fetch('/api/voice-cloning');
        if (voicesRes.ok) {
            const voiceData = await voicesRes.json();
            const list = voiceData.cloned_voices || voiceData.data?.cloned_voices || [];
            // Sadece tamamlanmış sesleri al
            setClonedVoices(list.filter((v: ClonedVoice) => v.status === 'completed' && v.voiceId));
        }

        const favRes = await fetch('/api/favorites');
        if (favRes.ok) {
          const favData = await favRes.json();
          setFavorites(favData.favorites || []);
        }

        // History verilerini de çek (son 5 kayıt)
        fetchHistory();
      } catch (error) {
        console.error('Veri çekme hatası:', error);
      } finally {
        setIsLoadingVoices(false);
      }
    };

    if (session) fetchData();
  }, [session]);

  // Voices sayfasından gelen ses seçimini kontrol et
  useEffect(() => {
    const selectedVoiceId = localStorage.getItem('selectedVoiceId');
    if (selectedVoiceId) {
      // Statik sesler ve klonlanmış sesler arasında ara
      const staticVoice = staticVoices.find(v => v.id === selectedVoiceId);
      const clonedVoice = clonedVoices.find(cv => cv.voiceId === selectedVoiceId);
      
      if (staticVoice || clonedVoice) {
        updateParam('voice_id', selectedVoiceId);
        // localStorage'ı temizle
        localStorage.removeItem('selectedVoiceId');
      }
    }
  }, [clonedVoices]); // clonedVoices yüklendiğinde çalışacak

  // History fetch fonksiyonu
  const fetchHistory = async () => {
    try {
      setIsLoadingHistory(true);
      const response = await fetch('/api/history?page=1&limit=5');
      if (response.ok) {
        const data = await response.json();
        setHistories(data.data.histories || []);
      }
    } catch (error) {
      console.error('History fetch hatası:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const favoriteVoiceIds = favorites.map(fav => fav.voiceId);
  const userPlan = userData?.plan || 'free';

  // --- Utility Functions ---
  // Ses adını ID'den bulma fonksiyonu
  const getVoiceName = (id: string) => {
    const foundVoice = staticVoices.find(v => v.id === id);
    return foundVoice ? foundVoice.name : id;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // --- Voice Logic ---
  const availableVoices: VoiceUI[] = [
    ...clonedVoices.map(cv => ({
        id: cv.voiceId,
        name: cv.name,
        description: 'Klonlanmış Sesiniz',
        avatar: '🎙️',
        isCloned: true,
        isPremium: false
    })),
    ...staticVoices // Dosyadan gelen statik sesler
  ];

  // Tekrarları önlemek için map kullanımı
  const uniqueVoices = Array.from(new Map(availableVoices.map(item => [item.id, item])).values());
  const allVoices = uniqueVoices;

  const selectedVoice = allVoices.find(v => v.id === studioParams.voice_id) || allVoices[0];
  const estimatedCredits = Math.ceil(studioParams.text.length * (studioParams.model === 'speech-2.6-turbo' ? 0.6 : 1.0));

  const filteredVoices = allVoices.filter(voice => 
    voice.name.toLowerCase().includes(voiceSearch.toLowerCase()) ||
    voice.description.toLowerCase().includes(voiceSearch.toLowerCase())
  );

  const updateParam = (key: keyof StudioParams, value: any) => {
    setStudioParams(prev => ({ ...prev, [key]: value }));
  };

  // --- Handlers (Gerçek Fonksiyonlar) ---

  const handleVoicePreview = (voice: VoiceUI, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const previewUrl = voice.previewUrl || `/data/voice-preview/${voice.id}.mp3`;
    
    // Aynı sese tıklandıysa durdur
    if (previewPlaying === voice.id) {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.currentTime = 0;
      }
      setPreviewPlaying(null);
      return;
    }
    
    // Başka ses çalıyorsa onu durdur
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
    
    const audio = new Audio(previewUrl);
    previewAudioRef.current = audio;
    
    audio.addEventListener('ended', () => setPreviewPlaying(null));
    audio.addEventListener('error', () => setPreviewPlaying(null));
    
    audio.play().then(() => setPreviewPlaying(voice.id)).catch(() => setPreviewPlaying(null));
  };

  const handleGenerate = async () => {
    const userCredits = typeof userData?.credits === 'number' ? userData.credits : 0;
    
    // Kredi Kontrolü
    if (!userData || userCredits < estimatedCredits) {
      alert(`Yetersiz kredi! ${estimatedCredits} kredi gerekiyor, ${userCredits} krediniz var.`);
      return;
    }

    // Plan ve Premium Ses Kontrolü
    const currentVoice = staticVoices.find(v => v.id === studioParams.voice_id);
    if (userPlan === 'free' && currentVoice?.isPremium && !favoriteVoiceIds.includes(studioParams.voice_id)) {
      alert('Bu premium bir sestir. Üretim yapabilmek için Premium plana geçin veya sesi favorilerinize ekleyin.');
      return;
    }

    setIsGenerating(true);

    // Audio Provider Kuyruğuna "Yükleniyor" placeholder'ı ekle
    const loadingTrack: AudioTrack = {
        id: `loading-${Date.now()}`,
        title: `Üretiliyor...`,
        voiceCharacter: selectedVoice?.name || 'AI',
        voiceId: studioParams.voice_id,
        audioUrl: '',
        duration: 0,
        metadata: {
          text: studioParams.text,
          emotion: studioParams.emotion,
          language: studioParams.language,
          model: studioParams.model,
          characterCount: studioParams.text.length
        }
    };
    controls.addToQueue(loadingTrack);

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: studioParams.text,
          voiceId: studioParams.voice_id,
          emotion: studioParams.emotion,
          speed: studioParams.speed,
          pitch: studioParams.pitch,
          volume: studioParams.volume,
          language: studioParams.language, // API'ye 'Turkish' gibi string gider
          model: studioParams.model
        }),
      });

      if (response.ok) {
        const result = await response.json();
        const audioUrl = result.output || result.audioUrl || result.data?.output;
        
        // Yükleniyor'u kaldır
        controls.removeFromQueue(loadingTrack.id);
        
        if (!audioUrl) throw new Error("Ses URL'si bulunamadı");

        // Gerçek sesi kuyruğa ekle ve çal
        const audioTrack: AudioTrack = {
          id: `tts-${Date.now()}`,
          title: studioParams.text.substring(0, 30) + '...',
          voiceCharacter: selectedVoice?.name || 'AI',
          voiceId: studioParams.voice_id,
          audioUrl: audioUrl,
          duration: 0,
          metadata: {
            text: studioParams.text,
            emotion: studioParams.emotion,
            language: studioParams.language,
            model: studioParams.model,
            characterCount: studioParams.text.length
          }
        };

        controls.addToQueue(audioTrack);
        controls.play(audioTrack);
        
        // Kredileri güncelle
        if (userData && result.remainingCredits !== undefined) {
            setUserData({ ...userData, credits: result.remainingCredits });
        }
        
        // History'yi yenile
        fetchHistory();
      } else {
        throw new Error('Ses üretimi başarısız');
      }
    } catch (error) {
      console.error(error);
      controls.removeFromQueue(loadingTrack.id);
      alert('Hata oluştu, lütfen tekrar deneyin.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleHistoryPlay = (historyItem: HistoryItem) => {
    // Audio Provider'a history item'ı track olarak ekle
    const audioTrack: AudioTrack = {
      id: `history-${historyItem.id}`,
      title: historyItem.text.substring(0, 30) + '...',
      voiceCharacter: getVoiceName(historyItem.voiceId),
      voiceId: historyItem.voiceId,
      audioUrl: historyItem.audioUrl,
      duration: 0,
      metadata: {
        text: historyItem.text,
        emotion: historyItem.emotion,
        language: historyItem.language,
        model: 'history',
        characterCount: historyItem.characterCount
      }
    };

    controls.addToQueue(audioTrack);
    controls.play(audioTrack);
  };

  // --- Sub-Components (Clean Architecture) ---

  const VoiceCard = ({ voice, isSelected, onSelect }: { voice: VoiceUI, isSelected: boolean, onSelect: () => void }) => (
    <div 
        onClick={onSelect}
        className={`group relative p-3 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center gap-3 ${
            isSelected 
            ? 'bg-indigo-50/50 border-indigo-500/30 ring-1 ring-indigo-500/20' 
            : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-sm'
        }`}
    >
        {/* Avatar Area */}
        <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center text-lg shadow-sm border ${
            voice.isCloned ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white border-transparent' : 'bg-slate-50 border-slate-100 text-slate-700'
        }`}>
            {voice.isCloned ? <Mic size={18} /> : (voice.avatar || voice.name[0])}
            
            {/* Play Button - StopPropagation ile eklendi */}
            <button
                onClick={(e) => handleVoicePreview(voice, e)}
                className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center shadow-md transition-all z-10 ${
                    previewPlaying === voice.id ? 'bg-indigo-600 text-white scale-110' : 'bg-white text-slate-900 group-hover:scale-100 scale-90 sm:scale-0 group-hover:bg-indigo-600 group-hover:text-white'
                }`}
            >
                {previewPlaying === voice.id ? <Pause size={10} fill="currentColor" /> : <Play size={10} fill="currentColor" />}
            </button>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
                <span className={`font-bold text-sm truncate ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>
                    {voice.name}
                </span>
                {voice.isPremium && <span className="text-[9px] bg-gradient-to-r from-amber-400 to-orange-500 text-white px-1.5 py-0.5 rounded-full font-bold shadow-sm tracking-wide">PRO</span>}
                {favoriteVoiceIds.includes(voice.id) && <span className="text-[9px] bg-rose-500 text-white px-1.5 py-0.5 rounded-full font-bold">FAV</span>}
            </div>
            <div className="text-xs text-slate-500 truncate font-medium">{voice.description}</div>
        </div>

        {/* Selection Indicator */}
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
            isSelected ? 'border-indigo-500 bg-indigo-500' : 'border-slate-200 bg-transparent'
        }`}>
            {isSelected && <Check size={12} className="text-white stroke-[3]" />}
        </div>
    </div>
  );

  const SettingsPanel = () => (
    <div className="space-y-6 pb-6">
       {/* Mobile Header for Sheet */}
       <div className="lg:hidden flex justify-center mb-2">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full"></div>
       </div>

        {/* Models */}
        <div className="space-y-3">
             <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Kalite Modeli</label>
             <div className="flex gap-3">
                {[
                    { id: 'speech-2.6-hd', label: 'HD Kalite', desc: 'En gerçekçi', icon: Sparkles, color: 'blue' },
                    { id: 'speech-2.6-turbo', label: 'Turbo', desc: 'Hızlı & Ucuz', icon: Zap, color: 'amber' }
                ].map((m) => (
                    <button
                        key={m.id}
                        onClick={() => updateParam('model', m.id)}
                        className={`flex-1 p-3 rounded-2xl border text-left transition-all ${
                            studioParams.model === m.id
                            ? 'bg-slate-800 text-white border-slate-800 shadow-lg shadow-slate-200'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <m.icon size={14} className={studioParams.model === m.id ? 'text-white' : `text-${m.color}-500`} />
                            <span className="font-bold text-sm">{m.label}</span>
                        </div>
                        <div className={`text-[10px] font-medium ${studioParams.model === m.id ? 'text-slate-300' : 'text-slate-400'}`}>
                            {m.desc}
                        </div>
                    </button>
                ))}
             </div>
        </div>

        <GridSelector 
            label="Dil Seçimi"
            options={languages} 
            value={studioParams.language} 
            onChange={(v: string) => updateParam('language', v)} 
        />

        <GridSelector 
            label="Duygu Durumu"
            options={emotions} 
            value={studioParams.emotion} 
            onChange={(v: string) => updateParam('emotion', v)} 
        />

        <div className="space-y-4 pt-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">İnce Ayarlar</label>
            <ModernSlider 
                label="Konuşma Hızı" icon={Gauge} min={0.5} max={2} step={0.1} value={studioParams.speed} 
                onChange={(v: number) => updateParam('speed', v)} 
                formatValue={(v: number) => `${v}x`}
            />
            <ModernSlider 
                label="Ses Perdesi" icon={Activity} min={-12} max={12} step={1} value={studioParams.pitch} 
                onChange={(v: number) => updateParam('pitch', v)}
                formatValue={(v: number) => v > 0 ? `+${v}` : v}
            />
            <ModernSlider 
                label="Ses Şiddeti" icon={Volume2} min={0} max={1} step={0.1} value={studioParams.volume} 
                onChange={(v: number) => updateParam('volume', v)}
                formatValue={(v: number) => `%${Math.round(v * 100)}`}
            />
        </div>
    </div>
  );

  const HistoryPanel = () => (
    <div className="space-y-4 pb-6">
       {/* Mobile Header for Sheet */}
       <div className="lg:hidden flex justify-center mb-2">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full"></div>
       </div>

       {isLoadingHistory ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mb-4"></div>
            <p className="text-slate-500 text-xs">Geçmiş yükleniyor...</p>
          </div>
       ) : histories.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Volume2 className="w-6 h-6 text-slate-300" />
            </div>
            <h3 className="text-slate-900 font-medium mb-2 text-sm">Henüz kayıt yok</h3>
            <p className="text-slate-500 text-xs mb-4">İlk seslendirmenizi yaparak başlayın.</p>
          </div>
       ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Son Kayıtlar</label>
              <button
                onClick={() => window.location.href = '/dashboard/history'}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
              >
                Tümünü Gör
              </button>
            </div>
            
            <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
              {histories.map((item) => (
                <div
                  key={item.id}
                  className="group p-3 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => handleHistoryPlay(item)}
                >
                  <div className="flex items-start gap-3">
                    <button className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs hover:bg-indigo-700 transition-colors">
                      <Play size={12} fill="currentColor" />
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-900 text-xs font-medium line-clamp-2 mb-1" title={item.text}>
                        {item.text}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded">
                          <User className="w-3 h-3" />
                          {getVoiceName(item.voiceId)}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{emotionNames[item.emotion] || item.emotion}</span>
                        <span>•</span>
                        <span>{formatDate(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
       )}
    </div>
  );

  return (
    <div className={`flex h-[calc(100vh-theme(spacing.24))] bg-[#F8FAFC] ${inter.className} text-slate-900 overflow-hidden relative selection:bg-indigo-100 selection:text-indigo-900`}>
      
      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 flex flex-col relative z-0 h-full max-w-5xl mx-auto w-full">
        
        {/* Top Bar */}
        <header className="h-16 flex items-center justify-between px-4 sm:px-8 shrink-0">
             <div className="flex flex-col">
                <h1 className="font-extrabold text-xl text-slate-900 tracking-tight flex items-center gap-2">
                   Metin Stüdyosu <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider hidden sm:inline-block">Beta</span>
                </h1>
                <span className="text-xs text-slate-400 font-medium">Profesyonel seslendirme aracı</span>
             </div>

             <div className="flex items-center gap-3">
                 <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-slate-200 shadow-sm">
                    <div className={`w-2 h-2 rounded-full ${userData?.credits && userData.credits > 1000 ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'}`}></div>
                    <span className="text-xs font-bold text-slate-700">{userData?.credits?.toLocaleString() ?? 0} Kredi</span>
                 </div>
             </div>
        </header>

        {/* Editor Area */}
        <main className="flex-1 relative mx-2 sm:mx-8 mb-4 bg-white rounded-3xl shadow-[0_2px_20px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden group flex flex-col">
            <textarea
                value={studioParams.text}
                onChange={(e) => updateParam('text', e.target.value)}
                className="flex-1 w-full resize-none border-none focus:ring-0 text-lg sm:text-2xl leading-relaxed text-slate-800 placeholder-slate-300 p-6 sm:p-10 outline-none font-medium bg-transparent"
                placeholder="Buraya metninizi yazın... Yapay zeka seslendirmesi için hazır."
                spellCheck={false}
            />
            
            {/* Bottom Info inside textarea */}
            <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center text-xs font-medium text-slate-500">
                <span className={`${studioParams.text.length > 5000 ? 'text-red-600 font-bold' : studioParams.text.length > 1000 ? 'text-indigo-600' : ''}`}>
                    {studioParams.text.length} karakter
                </span>
                <span className="hidden sm:inline-block opacity-60">
                   Yaklaşık maliyet: {estimatedCredits} kredi
                </span>
            </div>
        </main>

        {/* ================= MOBILE BOTTOM CONTROL BAR (Floating) ================= */}
        <div className="lg:hidden p-4 pb-6 z-30 shrink-0">
             <div className="bg-white/90 backdrop-blur-xl p-2 rounded-[24px] border border-white/20 shadow-[0_8px_30px_rgba(0,0,0,0.12)] ring-1 ring-black/5 flex items-center gap-2">
                
                {/* Voice Select Button */}
                <button 
                    onClick={() => setActiveMobileSheet('voice_select')}
                    className="flex-1 flex items-center gap-3 p-2 pr-4 bg-slate-100/50 hover:bg-slate-100 rounded-2xl transition-colors text-left"
                >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm shadow-sm ${selectedVoice?.isCloned ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'}`}>
                         {selectedVoice?.isCloned ? <Mic size={16} /> : (selectedVoice?.avatar || selectedVoice?.name?.[0])}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Ses</span>
                        <span className="text-sm font-bold text-slate-900 truncate max-w-[100px] leading-tight">
                            {selectedVoice?.name}
                        </span>
                    </div>
                    <ChevronUp size={16} className="text-slate-400 ml-auto" />
                </button>

                {/* Settings Toggle */}
                <button 
                    onClick={() => setActiveMobileSheet('settings')}
                    className={`p-3.5 rounded-2xl transition-all ${
                        activeMobileSheet === 'settings' 
                        ? 'bg-slate-800 text-white shadow-lg' 
                        : 'bg-slate-100/50 text-slate-600 hover:bg-slate-100'
                    }`}
                >
                    <Settings size={20} />
                </button>

                {/* Generate Button - Big & Juicy */}
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !studioParams.text.trim()}
                    className="pl-4 pr-6 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 active:scale-95 transition-transform flex items-center gap-2 disabled:opacity-50 disabled:shadow-none"
                >
                    {isGenerating ? <Loader2 size={20} className="animate-spin" /> : <Wand2 size={20} fill="currentColor" className="opacity-80" />}
                </button>
             </div>
        </div>

      </div>

      {/* ================= DESKTOP SIDEBAR ================= */}
      <div className="hidden lg:flex w-96 bg-white border-l border-slate-100 flex-col shrink-0 shadow-[-4px_0_20px_rgba(0,0,0,0.02)] z-10">
          {/* Sidebar Tabs */}
          <div className="flex p-1.5 mx-6 mt-6 mb-2 bg-slate-100 rounded-xl">
             <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${
                  activeTab === 'settings'
                    ? 'text-slate-900 bg-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
             >
                Ayarlar & Ses
             </button>
             <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${
                  activeTab === 'history'
                    ? 'text-slate-900 bg-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
             >
                Geçmiş
             </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4 space-y-8">
              {activeTab === 'settings' ? (
                <>
                  {/* Desktop Voice Selector */}
                  <div className="space-y-3">
                      <div className="flex justify-between items-end">
                          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Seçili Ses</label>
                          <button onClick={() => setDesktopVoiceModal(true)} className="text-xs font-bold text-indigo-600 hover:text-indigo-700">Tümünü Gör</button>
                      </div>
                      
                      {/* Selected Voice Card (Large) */}
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl shadow-slate-200 relative overflow-hidden group">
                          <div className="absolute top-0 right-0 p-3 opacity-10">
                              <Music2 size={80} />
                          </div>
                          <div className="relative z-10 flex items-center gap-4">
                              <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
                                 {selectedVoice.isCloned ? <Mic size={20} /> : <span className="text-xl font-bold">{selectedVoice.name[0]}</span>}
                              </div>
                              <div>
                                  <div className="font-bold text-lg">{selectedVoice.name}</div>
                                  <div className="text-slate-400 text-xs font-medium">{selectedVoice.isCloned ? 'Klonlanmış AI Sesi' : 'Premium Stüdyo Sesi'}</div>
                              </div>
                          </div>
                          <div className="mt-4 pt-4 border-t border-white/10 flex gap-2">
                               <button onClick={(e) => handleVoicePreview(selectedVoice, e)} className="px-3 bg-white text-slate-900 rounded-lg flex items-center justify-center w-full py-2 hover:bg-slate-100 transition-colors font-bold text-xs gap-2">
                                    {previewPlaying === selectedVoice.id ? <><Pause size={14} fill="currentColor" /> Durdur</> : <><Play size={14} fill="currentColor" /> Örnek Dinle</>}
                               </button>
                          </div>
                      </div>

                      {/* Mini List */}
                      <div className="space-y-2 mt-4 max-h-[250px] overflow-y-auto custom-scrollbar">
                          {filteredVoices.map(voice => (
                              <VoiceCard key={voice.id} voice={voice} isSelected={studioParams.voice_id === voice.id} onSelect={() => updateParam('voice_id', voice.id)} />
                          ))}
                      </div>
                  </div>

                  {/* Settings */}
                  <SettingsPanel />
                </>
              ) : (
                <HistoryPanel />
              )}
          </div>

          <div className="p-6 border-t border-slate-100 bg-white">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !studioParams.text.trim()}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:shadow-none"
              >
                 {isGenerating ? <Loader2 className="animate-spin" /> : <><Wand2 size={18} /> Sesi Oluştur</>}
              </button>
          </div>
      </div>

      {/* ================= MOBILE BOTTOM SHEETS (DRAWER) ================= */}
      {activeMobileSheet && (
        <>
            <div 
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
                onClick={() => setActiveMobileSheet(null)}
            />
            <div className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] lg:hidden max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-300">
                {/* Drag Handle */}
                <div className="w-full flex justify-center pt-3 pb-1 shrink-0" onClick={() => setActiveMobileSheet(null)}>
                    <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
                </div>

                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
                    <h2 className="text-lg font-bold text-slate-800">
                        {activeMobileSheet === 'voice_select' ? 'Ses Kütüphanesi' :
                         activeMobileSheet === 'history' ? 'Üretim Geçmişi' : 'Stüdyo Ayarları'}
                    </h2>
                    <button onClick={() => setActiveMobileSheet(null)} className="p-2 bg-slate-100 rounded-full text-slate-500">
                        <X size={18} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-12 custom-scrollbar">
                    {activeMobileSheet === 'voice_select' && (
                        <>
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Ses ara..."
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all"
                                    value={voiceSearch}
                                    onChange={(e) => setVoiceSearch(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                {filteredVoices.map(voice => (
                                    <VoiceCard
                                        key={voice.id}
                                        voice={voice}
                                        isSelected={studioParams.voice_id === voice.id}
                                        onSelect={() => { updateParam('voice_id', voice.id); setActiveMobileSheet(null); }}
                                    />
                                ))}
                            </div>
                        </>
                    )}

                    {activeMobileSheet === 'settings' && <SettingsPanel />}
                    {activeMobileSheet === 'history' && <HistoryPanel />}
                </div>
            </div>
        </>
      )}

     {/* ================= DESKTOP VOICE MODAL ================= */}
     {desktopVoiceModal && (
       <>
         <div
           className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 hidden lg:block transition-opacity duration-300"
           onClick={() => setDesktopVoiceModal(false)}
         />
         <div className="fixed inset-0 z-50 hidden lg:flex items-center justify-center p-8">
           <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[80vh] flex flex-col">
             {/* Modal Header */}
             <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
               <h2 className="text-xl font-bold text-slate-800">Ses Kütüphanesi</h2>
               <button
                 onClick={() => setDesktopVoiceModal(false)}
                 className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200 transition-colors"
               >
                 <X size={20} />
               </button>
             </div>

             {/* Search */}
             <div className="px-8 py-4 border-b border-slate-50">
               <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <input
                   type="text"
                   placeholder="Ses ara..."
                   className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all"
                   value={voiceSearch}
                   onChange={(e) => setVoiceSearch(e.target.value)}
                 />
               </div>
             </div>

             {/* Voice Grid */}
             <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                 {filteredVoices.map(voice => (
                   <div
                     key={voice.id}
                     onClick={() => {
                       updateParam('voice_id', voice.id);
                       setDesktopVoiceModal(false);
                     }}
                     className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                       studioParams.voice_id === voice.id
                         ? 'border-indigo-200 bg-indigo-50 ring-1 ring-indigo-100'
                         : 'border-slate-200 bg-white hover:border-slate-300'
                     }`}
                   >
                     <div className="flex items-center gap-3 mb-3">
                       <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-sm">
                         {voice.isCloned ? <Mic size={16} /> : (voice.avatar || voice.name[0])}
                       </div>
                       <div className="flex-1 min-w-0">
                         <h3 className="font-semibold text-slate-900 text-sm truncate">{voice.name}</h3>
                         <p className="text-xs text-slate-500 truncate">{voice.description}</p>
                       </div>
                       {studioParams.voice_id === voice.id && (
                         <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                       )}
                     </div>
                     <button
                       onClick={(e) => {
                         e.stopPropagation();
                         handleVoicePreview(voice, e);
                       }}
                       className="w-full py-2 px-3 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
                     >
                       {previewPlaying === voice.id ? (
                         <><Pause size={12} fill="currentColor" /> Durdur</>
                       ) : (
                         <><Play size={12} fill="currentColor" /> Önizleme</>
                       )}
                     </button>
                   </div>
                 ))}
               </div>
             </div>
           </div>
         </div>
       </>
     )}

     <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 20px; }
      `}</style>
    </div>
  );
}