'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { 
  Play, 
  Pause, 
  Download, 
  Trash2, 
  Calendar,
  Clock,
  User,
  Volume2,
  ChevronLeft,
  ChevronRight,
  FileAudio,
  AlertTriangle,
  X
} from 'lucide-react';
// Ses verilerini isimlendirme için çekiyoruz
import { voices } from '@/lib/voices';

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

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export default function HistoryPage() {
  const { data: session } = useSession();
  const [histories, setHistories] = useState<HistoryItem[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioRefs, setAudioRefs] = useState<{[key: string]: HTMLAudioElement}>({});
  
  // Silme Modalı State'i
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, itemId: string | null}>({
    isOpen: false,
    itemId: null
  });

  // Duygu Çevirileri
  const emotionNames: {[key: string]: string} = {
    'neutral': 'Doğal', 'happy': 'Mutlu', 'sad': 'Üzgün', 'angry': 'Kızgın',
    'fearful': 'Korkulu', 'calm': 'Sakin', 'disgusted': 'Tiksinmiş',
    'surprised': 'Şaşkın', 'fluent': 'Akıcı', 'wise': 'Bilge', 
    'diligent': 'Çalışkan', 'expressive': 'Etkileyici', 'radiant': 'Işıltılı'
  };

  useEffect(() => { fetchHistory(); }, [pagination.page]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/history?page=${pagination.page}&limit=${pagination.limit}`);
      if (response.ok) {
        const data = await response.json();
        setHistories(data.data.histories);
        setPagination(data.data.pagination);
      }
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  // Ses adını ID'den bulma fonksiyonu
  const getVoiceName = (id: string) => {
    const foundVoice = voices.find(v => v.id === id);
    return foundVoice ? foundVoice.name : id; // Bulamazsa ID'yi göster
  };

  const handlePlay = async (historyItem: HistoryItem) => {
    try {
      if (playingId && playingId !== historyItem.id) {
        const currentAudio = audioRefs[playingId];
        if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
      }

      if (playingId === historyItem.id) {
        const currentAudio = audioRefs[playingId];
        if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
        setPlayingId(null);
        return;
      }

      let audio = audioRefs[historyItem.id];
      if (!audio) {
        audio = new Audio(historyItem.audioUrl);
        setAudioRefs(prev => ({ ...prev, [historyItem.id]: audio }));
        audio.onended = () => { setPlayingId(null); };
      }

      audio.play();
      setPlayingId(historyItem.id);
    } catch (error) { console.error(error); }
  };

  const handleDownload = (historyItem: HistoryItem) => {
    const link = document.createElement('a');
    link.href = historyItem.audioUrl;
    link.download = `voice-lab-${historyItem.id}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Modalı Aç
  const openDeleteModal = (id: string) => {
    setDeleteModal({ isOpen: true, itemId: id });
  };

  // Modalı Kapat
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, itemId: null });
  };

  // Silme İşlemini Onayla
  const confirmDelete = async () => {
    if (!deleteModal.itemId) return;

    try {
      const response = await fetch(`/api/history?id=${deleteModal.itemId}`, { method: 'DELETE' });
      if (response.ok) {
        fetchHistory();
        closeDeleteModal();
      } else {
        alert('Silinemedi.');
      }
    } catch (error) { console.error(error); }
  };

  const handlePageChange = (newPage: number) => setPagination(prev => ({ ...prev, page: newPage }));

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 font-sans relative">
      
      {/* Header */}
      <div className="border-b border-gray-100 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            Üretim Geçmişi
          </h1>
          <div className="text-xs text-gray-500 font-medium bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
             {pagination.total} Kayıt
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        
        {/* İstatistikler */}
        {!loading && histories.length > 0 && (
           <div className="flex flex-wrap gap-4 mb-8">
              <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center gap-3 shadow-sm flex-1 min-w-[200px]">
                 <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <Clock className="w-4 h-4" />
                 </div>
                 <div>
                    <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Toplam Süre</div>
                    <div className="text-sm font-bold text-gray-900">~{Math.ceil(histories.reduce((acc, h) => acc + h.characterCount, 0) / 15)} sn</div>
                 </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center gap-3 shadow-sm flex-1 min-w-[200px]">
                 <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                    <FileAudio className="w-4 h-4" />
                 </div>
                 <div>
                    <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Karakter</div>
                    <div className="text-sm font-bold text-gray-900">{histories.reduce((acc, h) => acc + h.characterCount, 0).toLocaleString()}</div>
                 </div>
              </div>
           </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mb-4"></div>
            <p className="text-gray-500 text-sm">Geçmiş yükleniyor...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && histories.length === 0 && (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Volume2 className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-gray-900 font-medium mb-2">Henüz kayıt yok</h3>
            <p className="text-gray-500 text-sm mb-6">İlk seslendirmenizi yaparak başlayın.</p>
            <button 
              onClick={() => window.location.href = '/dashboard'}
              className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Ses Oluştur
            </button>
          </div>
        )}

        {/* Liste */}
        {!loading && histories.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
               <div className="col-span-1">#</div>
               <div className="col-span-6 md:col-span-5">Metin & Ses</div>
               <div className="col-span-3 hidden md:block">Detaylar</div>
               <div className="col-span-2 hidden md:block text-right">Tarih</div>
               <div className="col-span-5 md:col-span-1 text-right">İşlem</div>
            </div>

            <div className="divide-y divide-gray-100">
              {histories.map((item) => {
                const isPlaying = playingId === item.id;
                const voiceName = getVoiceName(item.voiceId); // Gerçek ismi alıyoruz
                
                return (
                  <div key={item.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50/80 transition-colors group">
                    
                    <div className="col-span-1">
                      <button
                        onClick={() => handlePlay(item)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          isPlaying 
                            ? 'bg-black text-white' 
                            : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        {isPlaying ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 ml-0.5 fill-current" />}
                      </button>
                    </div>

                    <div className="col-span-6 md:col-span-5 pr-4">
                       <p className="text-gray-900 text-sm font-medium line-clamp-1 mb-1" title={item.text}>
                          {item.text}
                       </p>
                       <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded font-medium">
                             <User className="w-3 h-3" />
                             {voiceName}
                          </span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500 capitalize">{emotionNames[item.emotion] || item.emotion}</span>
                       </div>
                    </div>

                    <div className="col-span-3 hidden md:flex items-center gap-4 text-xs text-gray-500">
                       <div className="flex items-center gap-1.5" title="Karakter Sayısı">
                          <span className="font-medium text-gray-700">{item.characterCount}</span> krktr
                       </div>
                       <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                          {item.status === 'completed' ? 'Hazır' : 'İşleniyor'}
                       </div>
                    </div>

                    <div className="col-span-2 hidden md:block text-right text-xs text-gray-500">
                       {formatDate(item.createdAt)}
                    </div>

                    <div className="col-span-5 md:col-span-1 flex items-center justify-end gap-1">
                       <button
                         onClick={() => handleDownload(item)}
                         className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                         title="İndir"
                       >
                         <Download className="w-4 h-4" />
                       </button>
                       <button
                         onClick={() => openDeleteModal(item.id)}
                         className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors group/delete"
                         title="Sil"
                       >
                         <Trash2 className="w-4 h-4 group-hover/delete:stroke-2" />
                       </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 border-t border-gray-100 pt-6">
             <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={!pagination.hasPrev}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 disabled:opacity-30 disabled:hover:text-gray-500 transition-colors"
             >
                <ChevronLeft className="w-4 h-4" /> Önceki
             </button>

             <div className="text-xs font-medium text-gray-400">
                Sayfa {pagination.page} / {pagination.totalPages}
             </div>

             <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={!pagination.hasNext}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 disabled:opacity-30 disabled:hover:text-gray-500 transition-colors"
             >
                Sonraki <ChevronRight className="w-4 h-4" />
             </button>
          </div>
        )}
      </div>

      {/* DELETE MODAL (Custom UI) */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity"
            onClick={closeDeleteModal}
          ></div>

          {/* Modal Content */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                 <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                 </div>
                 <button 
                   onClick={closeDeleteModal}
                   className="text-gray-400 hover:text-gray-600 transition-colors"
                 >
                   <X className="w-5 h-5" />
                 </button>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 mb-2">Kaydı silmek istiyor musunuz?</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">
                Bu işlem geri alınamaz. Bu ses kaydı sunucularımızdan kalıcı olarak silinecektir.
              </p>

              <div className="flex items-center gap-3">
                <button
                  onClick={closeDeleteModal}
                  className="flex-1 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors shadow-sm"
                >
                  Evet, Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}