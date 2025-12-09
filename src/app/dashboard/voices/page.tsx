'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Play, Heart, Search, Filter, Volume2, 
  Pause, Plus, ArrowRight,
  Sparkles, Zap, Gamepad2, BookOpen, Tv, Smile,
  User, Calendar, MessageCircle, Megaphone
} from 'lucide-react';
import { voices, VoiceCharacter } from '@/lib/voices';

// --- TİP TANIMLAMALARI (Hataları önlemek için) ---
interface UserFavorite {
  id: string;
  voiceId: string;
  voiceName: string;
  createdAt: string;
}

// Kategori objesinin yapısını tanımlıyoruz
interface CategoryDef {
  id: string;
  label: string;
  keywords?: string[]; // '?' sayesinde bu alanın zorunlu olmadığını belirtiyoruz (Tümü için yok)
  icon: any;
}

// --- ÇEVİRİ SÖZLÜĞÜ ---
const EMOTION_TRANSLATIONS: Record<string, string> = {
  'wise': 'Bilge',
  'diligent': 'Çalışkan',
  'expressive': 'Etkileyici',
  'radiant': 'Işıltılı',
  'approachable': 'Samimi',
  'contrarian': 'Muhalif',
  'compelling': 'İlgi Çekici',
  'understated': 'Sade',
  'pompous': 'Şatafatlı',
  'serene': 'Huzurlu',
  'professional': 'Profesyonel',
  'reserved': 'Mesafeli',
  'whisper': 'Fısıltı',
  'calm': 'Sakin',
  'upbeat': 'Neşeli',
  'playful': 'Şakacı',
  'upset': 'Üzgün',
  'gentle': 'Nazik',
  'magnetic': 'Manyetik',
  'authoritative': 'Otoriter',
  'sophisticated': 'Sofistike',
  'trustworthy': 'Güvenilir',
  'charming': 'Büyüleyici',
  'bold': 'Cesur',
  'persuasive': 'İkna Edici',
  'patient': 'Sabırlı',
  'explanatory': 'Açıklayıcı',
  'engaging': 'Sürükleyici'
};

// --- KATEGORİ SİSTEMİ ---
const CATEGORIES: CategoryDef[] = [
  { id: 'all', label: 'Tümü', icon: null },
  { 
    id: 'narrative', 
    label: 'Hikaye & Kitap', 
    keywords: ['story', 'hikaye', 'narrat', 'anlatı', 'book', 'kitap', 'belgesel', 'wise', 'bilge', 'poet', 'şiir', 'history', 'tarih', 'myth', 'mit'], 
    icon: BookOpen 
  },
  { 
    id: 'news', 
    label: 'Haber & Eğitim', 
    keywords: ['news', 'haber', 'educat', 'eğiti', 'explain', 'açıklayıcı', 'profession', 'profesyonel', 'teacher', 'öğretmen', 'formal', 'resmi', 'trustworthy', 'güvenilir', 'authority', 'otoriter', 'deep', 'derin'], 
    icon: Tv 
  },
  { 
    id: 'marketing', 
    label: 'Reklam & Tanıtım', 
    keywords: ['ad', 'reklam', 'promo', 'tanıtım', 'persuasive', 'ikna', 'sale', 'satış', 'upbeat', 'neşeli', 'radiant', 'ışıltılı', 'energetic', 'enerjik', 'bold', 'cesur', 'engaging', 'ilgi', 'magnetic', 'manyetik', 'charming', 'büyüleyici'], 
    icon: Megaphone 
  },
  { 
    id: 'conversational', 
    label: 'Sohbet & Yaşam', 
    keywords: ['chat', 'sohbet', 'calm', 'sakin', 'gentle', 'nazik', 'patient', 'sabırlı', 'warm', 'sıcak', 'friend', 'arkadaş', 'partner', 'life', 'yaşam', 'serene', 'huzurlu', 'soft', 'yumuşak', 'approachable', 'samimi', 'sophisticated', 'sofistike'], 
    icon: MessageCircle 
  },
  { 
    id: 'character', 
    label: 'Karakter & Oyun', 
    keywords: ['game', 'oyun', 'character', 'karakter', 'anim', 'cartoon', 'çizgi', 'playful', 'şakacı', 'act', 'rol', 'drama', 'upset', 'üzgün', 'whisper', 'fısıltı', 'boss', 'npc', 'fantasy', 'fantastik', 'scary', 'korkunç', 'villain', 'kötü', 'hero', 'kahraman', 'pompous', 'şatafatlı'], 
    icon: Gamepad2 
  },
];

export default function VoicesPage() {
  const { data: session } = useSession();
  
  // State
  const [favorites, setFavorites] = useState<UserFavorite[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('Keşfet');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Filtreler
  const [selectedGender, setSelectedGender] = useState('all');
  const [selectedAge, setSelectedAge] = useState('all');

  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);

  // Tablar
  const tabs = [
    { id: 'Keşfet', name: 'Keşfet', icon: Search },
    { id: 'Seslerim', name: 'Seslerim', icon: Heart },
    { id: 'Varsayılan', name: 'Varsayılan', icon: Volume2 },
  ];

  // Logic
  useEffect(() => { if (session?.user?.id) fetchFavorites(); }, [session]);
  
  const fetchFavorites = async () => {
    try {
      const response = await fetch('/api/favorites');
      if (response.ok) {
        const data = await response.json();
        setFavorites(data.favorites || []);
      }
    } catch (error) { console.error(error); }
  };

  const toggleFavorite = (voice: VoiceCharacter, e: React.MouseEvent) => {
    e.stopPropagation();
    const isFavorite = favorites.some(fav => fav.voiceId === voice.id);
    
    // UI Simülasyonu (Gerçek API call buraya gelecek)
    if (isFavorite) {
        setFavorites(prev => prev.filter(f => f.voiceId !== voice.id));
    } else {
        setFavorites(prev => [...prev, { 
            id: 'temp-id', 
            voiceId: voice.id, 
            voiceName: voice.name, 
            createdAt: new Date().toISOString() 
        }]);
    }
  };

  const playPreview = (voice: VoiceCharacter) => {
    if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
    if (currentPlayingId === voice.id) {
        setCurrentPlayingId(null); setCurrentAudio(null); return;
    }
    if (voice.previewUrl) {
      const audio = new Audio(voice.previewUrl);
      audio.play();
      setCurrentAudio(audio);
      setCurrentPlayingId(voice.id);
      audio.onended = () => { setCurrentPlayingId(null); setCurrentAudio(null); };
    }
  };

  const stopCurrentAudio = () => {
    if (currentAudio) { currentAudio.pause(); setCurrentPlayingId(null); setCurrentAudio(null); }
  };

  // --- FILTRELEME MANTIĞI ---
  const getFilteredVoices = () => {
    let result = voices;

    // 1. Text Search
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(v => 
        v.name.toLowerCase().includes(lower) || 
        v.description.toLowerCase().includes(lower) ||
        v.emotion.toLowerCase().includes(lower)
      );
    }

    // 2. Kategori (Keyword Matching) - DÜZELTİLEN KISIM
    if (selectedCategory !== 'all') {
      const cat = CATEGORIES.find(c => c.id === selectedCategory);
      
      // TypeScript Güvenlik Kontrolü: Keywords var mı?
      if (cat && cat.keywords) {
        result = result.filter(v => {
          // Sesin tüm özelliklerini birleştirip arıyoruz
          const text = `${v.name} ${v.description} ${v.emotion} ${v.accent}`.toLowerCase();
          // TypeScript artık keywords'ün undefined olmadığından emin
          return cat.keywords!.some(k => text.includes(k.toLowerCase()));
        });
      }
    }

    // 3. Cinsiyet
    if (selectedGender !== 'all') {
      result = result.filter(v => v.gender === selectedGender);
    }

    // 4. Yaş
    if (selectedAge !== 'all') {
      result = result.filter(v => v.age === selectedAge);
    }

    // 5. Tab
    if (activeTab === 'Seslerim') result = result.filter(v => favorites.some(f => f.voiceId === v.id));
    if (activeTab === 'Varsayılan') result = result.filter(v => !v.isPremium);

    return result;
  };

  const voicesToShow = getFilteredVoices();

  const getTranslatedEmotion = (emotion: string) => {
    const key = emotion.toLowerCase();
    return EMOTION_TRANSLATIONS[key] || (key.charAt(0).toUpperCase() + key.slice(1));
  };

  // --- VİTRİN İÇERİKLERİ ---
  const getBannerContent = () => {
    switch (selectedCategory) {
      case 'narrative':
        return {
          title: 'Hikayenizi Anlatın',
          desc: 'Sesli kitaplar, belgeseller ve şiirsel anlatımlar için derinlikli ve akıcı sesler.',
          gradient: 'from-amber-600 to-orange-600',
          icon: BookOpen
        };
      case 'character':
        return {
          title: 'Karakterlere Can Verin',
          desc: 'Oyunlar, animasyonlar ve yaratıcı projeler için eşsiz tonlara sahip karakter sesleri.',
          gradient: 'from-violet-600 to-purple-600',
          icon: Gamepad2
        };
      case 'news':
        return {
          title: 'Bilgiyi Güvenle Sunun',
          desc: 'Haber bültenleri, kurumsal eğitimler ve sunumlar için net, otoriter ve profesyonel sesler.',
          gradient: 'from-blue-600 to-cyan-600',
          icon: Tv
        };
      case 'marketing':
        return {
          title: 'İkna Edin ve Satış Yapın',
          desc: 'Reklam filmleri ve ürün tanıtımları için yüksek enerjili, ikna edici ve dikkat çekici tonlar.',
          gradient: 'from-pink-600 to-rose-600',
          icon: Megaphone
        };
      case 'conversational':
        return {
          title: 'Doğal Sohbet Deneyimi',
          desc: 'AI asistanlar, podcastler ve terapi uygulamaları için sakin, nazik ve samimi konuşma sesleri.',
          gradient: 'from-emerald-600 to-teal-600',
          icon: MessageCircle
        };
      default:
        return null;
    }
  };

  const bannerData = getBannerContent();

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 font-sans">
      
      {/* HEADER */}
      <header className="border-b border-gray-100 bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">V</span>
               </div>
               <h1 className="text-lg font-bold tracking-tight text-gray-900 hidden sm:block">Voice Lab</h1>
            </div>
            
            <nav className="hidden md:flex items-center gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                    activeTab === tab.id ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => window.location.href = '/dashboard/cloning'}
              className="flex items-center gap-2 px-4 py-2 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Ses Klonla</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        
        {/* KONTROL PANELİ */}
        <div className="flex flex-col gap-5 mb-8">
          
          {/* Arama */}
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="İsim, duygu veya kullanım alanı ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 bg-white border border-gray-200 rounded-xl text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/5 focus:border-gray-300 shadow-sm"
            />
          </div>

          {/* Filtreler */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Kategoriler Scroll */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide no-scrollbar w-full md:w-auto">
              {CATEGORIES.map((cat) => (
                <button 
                  key={cat.id} 
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                    selectedCategory === cat.id
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Yaş & Cinsiyet Dropdown */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative">
                <User className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <select 
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value)}
                  className="pl-8 pr-8 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 focus:outline-none focus:border-gray-400 appearance-none cursor-pointer hover:bg-gray-50"
                >
                  <option value="all">Tüm Cinsiyetler</option>
                  <option value="female">Kadın</option>
                  <option value="male">Erkek</option>
                </select>
              </div>

              <div className="relative">
                <Calendar className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <select 
                  value={selectedAge}
                  onChange={(e) => setSelectedAge(e.target.value)}
                  className="pl-8 pr-8 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700 focus:outline-none focus:border-gray-400 appearance-none cursor-pointer hover:bg-gray-50"
                >
                  <option value="all">Tüm Yaşlar</option>
                  <option value="young">Genç</option>
                  <option value="adult">Yetişkin</option>
                  <option value="senior">Yaşlı</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* VİTRİN / BANNER */}
        {activeTab === 'Keşfet' && bannerData && (
          <div className={`mb-10 rounded-2xl p-8 text-white relative overflow-hidden bg-gradient-to-r ${bannerData.gradient} shadow-lg animate-in fade-in zoom-in duration-300`}>
            <div className="relative z-10 max-w-2xl">
              <div className="flex items-center gap-2 mb-3 opacity-90">
                <bannerData.icon className="w-5 h-5" />
                <span className="text-sm font-bold uppercase tracking-wider">Kategori Vitrini</span>
              </div>
              <h2 className="text-3xl font-bold mb-3">{bannerData.title}</h2>
              <p className="text-white/90 text-lg mb-6 leading-relaxed">
                {bannerData.desc}
              </p>
            </div>
            <div className="absolute right-0 top-0 h-full w-1/3 opacity-10 pointer-events-none">
              <Sparkles className="w-full h-full" />
            </div>
          </div>
        )}

        {/* LİSTE BAŞLIĞI */}
        <div className="mb-4 flex items-end justify-between border-b border-gray-100 pb-2">
           <div>
             <h2 className="text-lg font-bold text-gray-900">
               {activeTab === 'Seslerim' ? 'Favorilerin' : 'Ses Kütüphanesi'}
             </h2>
             <p className="text-xs text-gray-500 mt-1">
               {voicesToShow.length} ses listeleniyor
             </p>
           </div>
        </div>

        {/* SES KARTLARI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {voicesToShow.map((voice) => {
            const isPlaying = currentPlayingId === voice.id;
            const isFavorite = favorites.some(fav => fav.voiceId === voice.id);
            const avatar = voice.avatar || '🎵';
            const translatedEmotion = getTranslatedEmotion(voice.emotion);

            return (
              <div 
                key={voice.id} 
                onClick={() => isPlaying ? stopCurrentAudio() : playPreview(voice)}
                className={`group bg-white rounded-xl border transition-all duration-200 p-4 flex flex-col relative cursor-pointer
                  ${isPlaying ? 'border-gray-900 ring-1 ring-gray-900/5 shadow-md' : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'}
                `}
              >
                {/* Kart Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="relative">
                    <div className={`w-12 h-12 rounded-full border flex items-center justify-center text-xl overflow-hidden bg-gray-50 border-gray-100`}>
                       {avatar}
                    </div>
                    {/* Play Butonu */}
                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center transition-all shadow-sm z-10
                        ${isPlaying ? 'bg-black text-white' : 'bg-white text-gray-900 border border-gray-200 group-hover:scale-110'}`}>
                      {isPlaying ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 ml-0.5 fill-current" />}
                    </div>
                  </div>

                  <button 
                    onClick={(e) => toggleFavorite(voice, e)}
                    className={`p-2 rounded-full transition-colors z-20 hover:bg-gray-50 ${
                      isFavorite ? 'text-red-500' : 'text-gray-300 hover:text-gray-500'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* İçerik */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 text-sm truncate">{voice.name}</h3>
                    {voice.isPremium && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-200">PRO</span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                     <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700 font-medium capitalize">
                        {translatedEmotion}
                     </span>
                  </div>

                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3 h-8">
                    {voice.description}
                  </p>
                </div>

                {/* Buton */}
                <button 
                  onClick={(e) => {
                     e.stopPropagation();
                     localStorage.setItem('selectedVoiceId', voice.id);
                     window.location.href = '/dashboard/studio';
                  }}
                  className="w-full mt-auto py-2 px-3 bg-white border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-black hover:text-white hover:border-transparent transition-all flex items-center justify-center gap-2"
                >
                  Seç
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
        
        {/* Sonuç Yok */}
        {voicesToShow.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-dashed border-gray-200">
            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
               <Filter className="w-6 h-6 text-gray-300" />
            </div>
            <p className="text-gray-500 text-sm">Bu filtrelerle eşleşen ses bulunamadı.</p>
            <button 
              onClick={() => {
                setSearchTerm(''); setSelectedCategory('all'); setSelectedGender('all'); setSelectedAge('all');
              }}
              className="mt-3 text-xs font-medium text-blue-600 hover:underline"
            >
              Filtreleri Temizle
            </button>
          </div>
        )}

      </main>
    </div>
  );
}