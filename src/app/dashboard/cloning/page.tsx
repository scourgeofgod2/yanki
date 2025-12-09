'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Mic, Upload, Sparkles, Lock, Star, Clock, Play, Pause, Square,
  Trash2, Download, AlertCircle, CheckCircle, FileAudio, Loader2, 
  Zap, Globe, Settings, ChevronDown, StopCircle, Volume2, Info
} from 'lucide-react';

interface ClonedVoice {
  id: string;
  voiceId: string;
  name: string;
  accuracy: string;
  originalFileName: string;
  fileSize: number;
  status: string;
  createdAt: string;
}

export default function CloningPage() {
  // --- STATE MANAGEMENT ---
  const [activeTab, setActiveTab] = useState('clone');
  const [inputType, setInputType] = useState<'upload' | 'record'>('upload');
  
  // File & Recording States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Form States
  const [voiceName, setVoiceName] = useState('');
  const [accuracy, setAccuracy] = useState(0.7);
  const [selectedModel, setSelectedModel] = useState<'speech-2.6-hd' | 'speech-2.6-hd-turbo'>('speech-2.6-hd');
  const [noiseReduction, setNoiseReduction] = useState(false);
  const [volumeNormalization, setVolumeNormalization] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Status States
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoadingVoices, setIsLoadingVoices] = useState(false);
  const [clonedVoices, setClonedVoices] = useState<ClonedVoice[]>([]);
  const [userData, setUserData] = useState<{id: string, credits: number, plan: string, voiceCloningLimit: number} | null>(null);
  
  // Polling States
  const [isPolling, setIsPolling] = useState(false);
  const [pollingMessage, setPollingMessage] = useState('');
  
  // Credit confirmation popup
  const [showCreditConfirm, setShowCreditConfirm] = useState(false);
  const [pendingCloneData, setPendingCloneData] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);

  // --- LOGIC & HELPERS ---

  const calculateRequiredCredits = () => {
    const baseCost = 50000;
    const multiplier = selectedModel === 'speech-2.6-hd-turbo' ? 0.4 : 1.0;
    return Math.ceil(baseCost * multiplier);
  };

  const loadUserData = async () => {
    try {
      const response = await fetch('/api/user');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) setUserData(data.user);
      }
    } catch (error) {
      console.error('Kullanıcı verisi alınamadı:', error);
    }
  };

  const loadClonedVoices = async () => {
    setIsLoadingVoices(true);
    try {
      const response = await fetch('/api/voice-cloning');
      if (response.ok) {
        const data = await response.json();
        if (data.success) setClonedVoices(data.data.cloned_voices || []);
      }
    } catch (error) {
      console.error('Klonlanmış sesler yüklenemedi:', error);
    } finally {
      setIsLoadingVoices(false);
    }
  };

  useEffect(() => {
    loadUserData();
    loadClonedVoices(); // Her zaman yükle ki limit gösterimi doğru olsun
    return () => {
      // Cleanup preview URL on unmount
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [activeTab]);

  // --- RECORDING LOGIC ---

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        // Dosya ismini tarihle oluştur
        const fileName = `kayit_${new Date().getTime()}.webm`;
        const file = new File([blob], fileName, { type: 'audio/webm' });
        
        validateAndSetFile(file);
        
        // Stream tracks kapat
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError('');
      
      // Timer başlat
      setRecordingDuration(0);
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

    } catch (err) {
      setError('Mikrofona erişilemedi. Lütfen izinleri kontrol edin.');
      console.error('Mic error:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // --- FILE HANDLING ---

  const validateAndSetFile = (file: File) => {
    if (file.size > 20 * 1024 * 1024) {
      setError('Dosya boyutu 20MB\'dan büyük olamaz.');
      return false;
    }
    
    // Geçici bir URL oluşturip ses süresini kontrol et
    const objectUrl = URL.createObjectURL(file);
    const audioElement = document.createElement('audio');
    audioElement.src = objectUrl;
    
    audioElement.addEventListener('loadedmetadata', () => {
      const duration = audioElement.duration;
      if (duration < 10 || duration > 300) {
        setError('Ses süresi 10 saniye ile 5 dakika arasında olmalıdır.');
        URL.revokeObjectURL(objectUrl);
        return;
      }
      
      // Validasyon başarılı
      setError('');
      setSelectedFile(file);
      setPreviewUrl(objectUrl);
    });
    
    audioElement.addEventListener('error', () => {
      setError('Ses dosyası okunamadı. Geçerli bir format seçin.');
      URL.revokeObjectURL(objectUrl);
    });

    return true;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) validateAndSetFile(file);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const clearSelection = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setRecordingDuration(0);
  };

  // --- POLLING SYSTEM ---

  const pollCloneStatus = async (requestId: string) => {
    setIsPolling(true);
    setPollingMessage('Ses klonlama işlemi başlatıldı...');
    
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/voice-cloning/status?requestId=${requestId}`);
        const data = await response.json();
        
        if (data.success) {
          const { status, progress, message } = data.data;
          
          switch (status) {
            case 'starting':
              setPollingMessage('Ses klonlama başlatılıyor...');
              break;
            case 'processing':
              setPollingMessage(`İşleniyor... ${progress ? `(${progress}%)` : ''}`);
              break;
            case 'completed':
              clearInterval(pollInterval);
              setIsPolling(false);
              setIsUploading(false);
              setSuccess(`Başarılı! "${voiceName}" ses klonunuz hazır. Stüdyoda kullanabilirsiniz.`);
              clearSelection();
              setVoiceName('');
              setSelectedModel('speech-2.6-hd');
              setUploadProgress(0);
              if (activeTab === 'voices') loadClonedVoices();
              break;
            case 'failed':
              clearInterval(pollInterval);
              setIsPolling(false);
              setIsUploading(false);
              setError(message || 'Ses klonlama işlemi başarısız oldu.');
              break;
            default:
              setPollingMessage('Durum kontrol ediliyor...');
          }
        } else {
          // API'dan hata gelirse polling'i durdur
          clearInterval(pollInterval);
          setIsPolling(false);
          setIsUploading(false);
          setError(data.error || 'Durum kontrol edilemedi.');
        }
      } catch (error) {
        console.error('Polling error:', error);
        // Ağ hatası varsa polling'i durdurma, tekrar denemeye devam et
        setPollingMessage('Durum kontrol ediliyor...');
      }
    }, 5000); // 5 saniyede bir kontrol et

    // 10 dakika sonra timeout
    setTimeout(() => {
      clearInterval(pollInterval);
      if (isPolling) {
        setIsPolling(false);
        setIsUploading(false);
        setError('İşlem zaman aşımına uğradı. Lütfen "Klonlanmış Sesler" sekmesinden durumu kontrol edin.');
      }
    }, 600000); // 10 dakika
  };

  // --- API SUBMISSION ---

  // Kredi onay popup'ını işle
  const handleCreditConfirmation = (confirmed: boolean) => {
    setShowCreditConfirm(false);
    if (confirmed && pendingCloneData) {
      // Onaylandıysa klonlamayı başlat
      executeCloneVoice(pendingCloneData);
    }
    setPendingCloneData(null);
  };

  // Asıl klonlama işlemini yap (kredi onaylı)
  const executeCloneVoice = async (cloneData?: any) => {
    const data = cloneData || {
      selectedFile,
      voiceName: voiceName.trim(),
      accuracy,
      selectedModel,
      noiseReduction,
      volumeNormalization
    };

    setIsUploading(true);
    setError('');
    setSuccess('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('audio', data.selectedFile);
      formData.append('voice_name', data.voiceName);
      formData.append('accuracy', data.accuracy.toString());
      formData.append('model', data.selectedModel);
      formData.append('noise_reduction', data.noiseReduction.toString());
      formData.append('volume_normalization', data.volumeNormalization.toString());

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + Math.random() * 20, 90));
      }, 500);

      // Kredi onayı ile API'ye istek gönder
      const response = await fetch('/api/voice-cloning?credit_confirmed=true', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 402) {
          setError(`Yetersiz kredi! ${responseData.error}`);
        } else {
          setError(responseData.error || 'Ses klonlama sırasında hata oluştu.');
        }
        setIsUploading(false);
        return;
      }

      if (responseData.success && responseData.data.requestId) {
        // Polling başlat
        pollCloneStatus(responseData.data.requestId);
      } else {
        setIsUploading(false);
        setError(responseData.error || 'Beklenmeyen bir hata oluştu.');
      }

    } catch (error) {
      console.error('Voice cloning error:', error);
      setIsUploading(false);
      setError('Bağlantı hatası oluştu.');
    }
  };

  const handleCloneVoice = async () => {
    if (!selectedFile || !voiceName.trim()) {
      setError('Lütfen ses dosyası ve ses ismi girin.');
      return;
    }

    if (voiceName.length < 2 || voiceName.length > 50) {
      setError('Ses ismi 2-50 karakter arasında olmalıdır.');
      return;
    }

    // Önce API'ye deneme isteği gönder, kredi onayı gerekiyor mu kontrol et
    try {
      const formData = new FormData();
      formData.append('audio', selectedFile);
      formData.append('voice_name', voiceName.trim());
      formData.append('accuracy', accuracy.toString());
      formData.append('model', selectedModel);
      formData.append('noise_reduction', noiseReduction.toString());
      formData.append('volume_normalization', volumeNormalization.toString());

      const response = await fetch('/api/voice-cloning', {
        method: 'POST',
        body: formData,
      });

      const responseData = await response.json();

      // Kredi onayı gerekiyor
      if (!response.ok && response.status === 402 && responseData.needsCreditConfirmation) {
        setPendingCloneData({
          selectedFile,
          voiceName: voiceName.trim(),
          accuracy,
          selectedModel,
          noiseReduction,
          volumeNormalization
        });
        setShowCreditConfirm(true);
        return;
      }

      // Diğer hata durumları
      if (!response.ok) {
        if (response.status === 402) {
          setError(`Yetersiz kredi! ${responseData.error}`);
        } else {
          setError(responseData.error || 'Ses klonlama sırasında hata oluştu.');
        }
        return;
      }

      // Başarılı - işleme devam
      if (responseData.success && responseData.data.requestId) {
        pollCloneStatus(responseData.data.requestId);
      } else {
        setError(responseData.error || 'Beklenmeyen bir hata oluştu.');
      }

    } catch (error) {
      console.error('Voice cloning error:', error);
      setError('Bağlantı hatası oluştu.');
    }
  };

  // Eski fonksiyonu tutuyoruz ama kullanılmıyor, logic yukarıya entegre
  const handleCloneVoiceOld = async () => {
    // Legacy support body... (Aslında handleCloneVoice ana logic'i kapsıyor)
  };

  // --- HELPERS ---
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getBadgeMessage = () => {
    if (!userData) return "Yükleniyor...";
    
    const { plan, voiceCloningLimit = 0, credits = 0 } = userData;
    const currentCloneCount = clonedVoices.length;
    
    // Free plan kontrolü - kredi kontrolü de ekle
    if (plan === 'free') {
      const requiredForHD = 50000;
      const requiredForTurbo = 20000;
      
      if (credits >= requiredForHD) return "Kredi ile ses klonlayabilirsiniz (HD+Turbo)";
      else if (credits >= requiredForTurbo) return "Kredi ile ses klonlayabilirsiniz (Turbo)";
      return "Yetersiz kredi (min. 20K gerekli)";
    }
    
    let totalLimit = voiceCloningLimit;
    if (!totalLimit || totalLimit <= 0) {
      const planLimits: Record<string, number> = {
        baslangic: 5, icerik: 10, profesyonel: 20, kurumsal: 50
      };
      totalLimit = planLimits[plan] || 0;
    }
    
    if (totalLimit > 0) {
      const remaining = Math.max(0, totalLimit - currentCloneCount);
      return `${remaining}/${totalLimit} limit • Kredi ile ek kullanım`;
    }
    
    return "Kredi ile kullanım";
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans">
      
      {/* Header */}
      <header className="border-b border-gray-100 bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <Mic className="w-4 h-4 text-white" />
             </div>
             <h1 className="text-lg font-bold tracking-tight text-gray-900 hidden sm:block">Ses Klonlama</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-2 ${
               userData?.plan === 'free' ? 'bg-orange-50 text-orange-700 border-orange-100' : 'bg-green-50 text-green-700 border-green-100'
            }`}>
               <span className={`w-1.5 h-1.5 rounded-full ${userData?.plan === 'free' ? 'bg-orange-500' : 'bg-green-500'}`}></span>
               {getBadgeMessage()}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Navigation Tabs - Modern & Minimal */}
        <div className="flex border-b border-gray-200 mb-8 w-full">
          <button
            onClick={() => setActiveTab('clone')}
            className={`px-4 py-3 text-sm font-medium transition-all relative ${
              activeTab === 'clone' 
                ? 'text-black after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-black' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Yeni Ses Klonla
          </button>
          <button
            onClick={() => setActiveTab('voices')}
            className={`px-4 py-3 text-sm font-medium transition-all relative ${
              activeTab === 'voices' 
                ? 'text-black after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-black' 
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Klonlanmış Sesler
          </button>
        </div>

        {/* Content Area */}
        {activeTab === 'clone' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Left Panel: Instructions */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <h2 className="text-base font-bold text-gray-900 mb-6 flex items-center gap-2">
                   <Info className="w-4 h-4" /> Nasıl Çalışır?
                </h2>
                <div className="space-y-6 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-[1px] before:bg-gray-100">
                  {[
                    { title: "Kaynak Ses", desc: "Sesi yükleyin veya kaydedin", icon: Upload },
                    { title: "AI Analizi", desc: "Ses karakteristiğiniz işlenir", icon: Zap },
                    { title: "Tamamlandı", desc: "Metinleri kendi sesinizle okutun", icon: CheckCircle }
                  ].map((step, idx) => (
                    <div key={idx} className="relative flex items-start gap-4">
                      <div className="relative z-10 w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-900 shadow-sm">
                        <step.icon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">{step.title}</h3>
                        <p className="text-gray-500 text-xs mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                <div className="flex items-start gap-3">
                  <Star className="w-4 h-4 text-gray-900 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm mb-2">En İyi Sonuç İçin</h3>
                    <ul className="text-gray-600 text-xs space-y-2 font-medium">
                      <li className="flex items-center gap-2">• Gürültüsüz ortamda kayıt alın</li>
                      <li className="flex items-center gap-2">• Doğal konuşma tonunuzu kullanın</li>
                      <li className="flex items-center gap-2">• En az 30 saniyelik veri sağlayın</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel: Action Area */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Input Type Selector */}
              <div className="flex gap-4 mb-4">
                 <button
                    onClick={() => { setInputType('upload'); clearSelection(); setError(''); }}
                    className={`flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                       inputType === 'upload' 
                          ? 'border-black bg-black text-white' 
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                 >
                    <Upload className="w-4 h-4" /> Dosya Yükle
                 </button>
                 <button
                    onClick={() => { setInputType('record'); clearSelection(); setError(''); }}
                    className={`flex-1 py-3 px-4 rounded-xl border text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                       inputType === 'record' 
                          ? 'border-red-600 bg-red-600 text-white' 
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                 >
                    <Mic className="w-4 h-4" /> Mikrofon ile Kaydet
                 </button>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden p-6">
                
                {/* Upload / Record Area */}
                {!selectedFile ? (
                  inputType === 'upload' ? (
                    <div
                      className="border-2 border-dashed border-gray-200 rounded-xl p-10 text-center transition-all hover:border-black hover:bg-gray-50 cursor-pointer group"
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5 text-gray-400 group-hover:text-black" />
                      </div>
                      <h3 className="text-gray-900 font-semibold mb-1">Dosyayı buraya sürükleyin</h3>
                      <p className="text-gray-500 text-xs mb-6">veya bilgisayarınızdan seçin (MP3, WAV, M4A)</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-10 text-center bg-gray-50/50">
                      {isRecording ? (
                        <div className="space-y-6">
                          <div className="animate-pulse">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto ring-4 ring-red-50">
                              <Mic className="w-8 h-8 text-red-600" />
                            </div>
                          </div>
                          <div>
                            <div className="text-3xl font-mono font-bold text-gray-900 mb-2">
                              {formatDuration(recordingDuration)}
                            </div>
                            <p className="text-red-600 text-xs font-medium animate-pulse">Kayıt yapılıyor...</p>
                          </div>
                          <button
                            onClick={stopRecording}
                            className="px-6 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 shadow-sm transition-all flex items-center gap-2 mx-auto"
                          >
                            <Square className="w-3 h-3 fill-current" />
                            Kaydı Bitir
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="w-12 h-12 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto">
                            <Mic className="w-5 h-5 text-gray-400" />
                          </div>
                          <h3 className="text-gray-900 font-semibold">Mikrofonla kayıt başlatın</h3>
                          <p className="text-gray-500 text-xs max-w-xs mx-auto">
                            En az 10 saniye konuşarak sesinizi klonlayın.
                          </p>
                          <button
                            onClick={startRecording}
                            className="px-5 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                          >
                            Kaydı Başlat
                          </button>
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white border border-gray-200 rounded-lg flex items-center justify-center">
                          <FileAudio className="w-5 h-5 text-gray-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm truncate max-w-[200px]">
                            {selectedFile.name}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {formatFileSize(selectedFile.size)}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={clearSelection}
                        className="p-2 hover:bg-white text-gray-400 hover:text-red-600 rounded-lg transition-colors border border-transparent hover:border-gray-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {previewUrl && (
                      <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                        <audio ref={audioPlayerRef} controls src={previewUrl} className="w-full h-8" />
                      </div>
                    )}
                  </div>
                )}

                {/* Settings Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">Ses İsmi</label>
                      <input
                        type="text"
                        value={voiceName}
                        onChange={(e) => setVoiceName(e.target.value)}
                        placeholder="Örn: Benim Sesim v1"
                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-black focus:border-black outline-none transition-all placeholder:text-gray-400"
                        maxLength={50}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Benzerlik Oranı</label>
                        <span className="text-xs font-mono font-medium px-2 py-0.5 bg-gray-100 rounded text-gray-600">
                          {Math.round(accuracy * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.1"
                        value={accuracy}
                        onChange={(e) => setAccuracy(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">Model Seçimi</label>
                    <div className="grid grid-cols-1 gap-3">
                      <button
                        onClick={() => setSelectedModel('speech-2.6-hd')}
                        className={`relative p-3 rounded-xl border text-left transition-all ${
                          selectedModel === 'speech-2.6-hd'
                            ? 'border-black bg-gray-50 ring-1 ring-black'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-gray-900 text-sm">HD Kalite</p>
                            <p className="text-xs text-gray-500">Profesyonel sonuçlar</p>
                          </div>
                          <span className="text-[10px] font-bold text-gray-700 bg-white border border-gray-200 px-2 py-1 rounded">50K Kredi</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setSelectedModel('speech-2.6-hd-turbo')}
                        className={`relative p-3 rounded-xl border text-left transition-all ${
                          selectedModel === 'speech-2.6-hd-turbo'
                            ? 'border-black bg-gray-50 ring-1 ring-black'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-gray-900 text-sm">Turbo Model</p>
                            <p className="text-xs text-gray-500">Hızlı ve ekonomik</p>
                          </div>
                          <span className="text-[10px] font-bold text-gray-700 bg-white border border-gray-200 px-2 py-1 rounded">20K Kredi</span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Advanced Settings Toggle */}
                <div className="pt-4">
                  <button 
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-2 text-xs font-medium text-gray-500 hover:text-black transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Gelişmiş Ayarlar
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showAdvanced && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in slide-in-from-top-2">
                      <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                        <input type="checkbox" checked={noiseReduction} onChange={(e) => setNoiseReduction(e.target.checked)} className="w-4 h-4 text-black rounded border-gray-300 focus:ring-black" />
                        <span className="text-sm text-gray-700">Gürültü Azaltma</span>
                      </label>
                      <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                        <input type="checkbox" checked={volumeNormalization} onChange={(e) => setVolumeNormalization(e.target.checked)} className="w-4 h-4 text-black rounded border-gray-300 focus:ring-black" />
                        <span className="text-sm text-gray-700">Ses Normalizasyonu</span>
                      </label>
                    </div>
                  )}
                </div>

                {/* Messages */}
                {error && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800 font-medium">{error}</p>
                  </div>
                )}
                {success && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-100 rounded-xl flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-green-800 font-medium">{success}</p>
                  </div>
                )}

                {/* Submit Area */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  {isUploading || isPolling ? (
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm font-medium text-gray-600">
                        <span>{isPolling ? pollingMessage : 'İşleniyor...'}</span>
                        <span>{isPolling ? '' : `${Math.round(uploadProgress)}%`}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        {isPolling ? (
                          <div className="bg-black h-full rounded-full animate-pulse" />
                        ) : (
                          <div 
                            className="bg-black h-full rounded-full transition-all duration-300 ease-out" 
                            style={{ width: `${uploadProgress}%` }} 
                          />
                        )}
                      </div>
                      <p className="text-center text-xs text-gray-400">
                        {isPolling 
                          ? 'Ses klonlama işlemi devam ediyor, lütfen sayfayı kapatmayın.'
                          : 'Bu işlem birkaç dakika sürebilir, lütfen sayfayı kapatmayın.'
                        }
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <div className="text-sm">
                        <span className="text-gray-500 block mb-1">Tahmini Maliyet:</span>
                        <div className="font-bold text-gray-900 text-lg flex items-center gap-1">
                          {calculateRequiredCredits().toLocaleString()} <span className="text-xs font-normal text-gray-500 bg-white border border-gray-200 px-1.5 rounded">KREDİ</span>
                        </div>
                      </div>
                      <button
                        onClick={handleCloneVoice}
                        disabled={!selectedFile || !voiceName.trim() || isUploading || isPolling}
                        className="w-full sm:w-auto px-8 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm transition-all flex items-center justify-center gap-2"
                      >
                        <Sparkles className="w-4 h-4" />
                        Klonlamayı Başlat
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Voices List Tab - Row Layout like History */}
        {activeTab === 'voices' && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden min-h-[400px]">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Klonlanmış Sesler</h2>
              <p className="text-gray-500 text-sm mt-1">Oluşturduğunuz tüm ses modelleri</p>
            </div>
            
            <div className="p-0">
              {isLoadingVoices ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                  <Loader2 className="w-8 h-8 animate-spin text-black mb-3" />
                  <p>Sesler yükleniyor...</p>
                </div>
              ) : clonedVoices.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                    <Mic className="w-6 h-6 text-gray-300" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">Henüz ses klonlamadınız</h3>
                  <p className="text-gray-500 text-sm mb-6">İlk ses modelinizi oluşturmak için başlayın.</p>
                  <button
                    onClick={() => setActiveTab('clone')}
                    className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition"
                  >
                    Yeni Ses Klonla
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {clonedVoices.map((voice) => (
                    <div key={voice.id} className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50 transition-colors">
                      {/* Avatar & Name */}
                      <div className="col-span-12 md:col-span-5 flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {voice.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm">{voice.name}</h3>
                          <p className="text-xs text-gray-400 font-mono">{voice.voiceId}</p>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="col-span-6 md:col-span-2">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide inline-flex items-center gap-1.5 ${
                          voice.status === 'completed' ? 'bg-green-50 text-green-700 border border-green-100' : 
                          voice.status === 'processing' ? 'bg-yellow-50 text-yellow-700 border border-yellow-100' : 
                          'bg-red-50 text-red-700 border border-red-100'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                             voice.status === 'completed' ? 'bg-green-500' : 
                             voice.status === 'processing' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}></span>
                          {voice.status === 'completed' ? 'Hazır' : voice.status === 'processing' ? 'İşleniyor' : 'Hata'}
                        </span>
                      </div>

                      {/* Stats */}
                      <div className="col-span-6 md:col-span-3 text-xs text-gray-500 flex flex-col gap-1">
                         <div className="flex justify-between md:justify-start md:gap-4">
                            <span>{formatDate(voice.createdAt)}</span>
                            <span>•</span>
                            <span>{formatFileSize(voice.fileSize)}</span>
                         </div>
                         <div className="font-medium text-gray-700">Kalite: {voice.accuracy}</div>
                      </div>

                      {/* Action */}
                      <div className="col-span-12 md:col-span-2 flex justify-end">
                        {voice.status === 'completed' && (
                          <button
                            onClick={() => window.location.href = `/dashboard/studio?voice=${voice.voiceId}`}
                            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-semibold hover:bg-black hover:text-white hover:border-black transition-all flex items-center gap-2"
                          >
                            <Play className="w-3 h-3" />
                            Kullan
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Credit Confirmation Popup */}
      {showCreditConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-100 transform transition-all scale-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Kredi Kullanımı</h3>
            </div>
            
            <div className="mb-6 space-y-3">
              {userData?.plan === 'free' ? (
                <p className="text-gray-600 text-sm">
                  <span className="font-semibold text-orange-600">Free plan</span> kullanıcısısınız.
                  Ses klonlama için kredi kullanımı gereklidir.
                </p>
              ) : (
                <p className="text-gray-600 text-sm">
                  Ses klonlama hakkınız <span className="font-semibold text-gray-900">{clonedVoices.length}/{userData?.voiceCloningLimit || 0}</span> durumunda.
                  Ek kullanım için kredi gereklidir.
                </p>
              )}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <p className="text-sm text-gray-800">
                  Bu işlem için <span className="font-bold">{calculateRequiredCredits().toLocaleString()} kredi</span> hesabınızdan düşülecektir.
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Mevcut bakiye: <span className="font-medium text-gray-900">{userData?.credits?.toLocaleString() || '0'} kredi</span>
                </p>
              </div>
              <p className="text-sm text-gray-500">
                Devam etmek istiyor musunuz?
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleCreditConfirmation(false)}
                className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition"
              >
                İptal
              </button>
              <button
                onClick={() => handleCreditConfirmation(true)}
                className="flex-1 px-4 py-2.5 bg-black text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition"
              >
                Onayla ve Devam Et
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}