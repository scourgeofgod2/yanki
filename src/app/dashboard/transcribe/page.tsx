'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  FileAudio, 
  Upload, 
  FileText, 
  Loader2, 
  Download, 
  Copy, 
  CheckCircle, 
  AlertCircle, 
  Zap, 
  Play, 
  Pause, 
  Trash2, 
  Languages, 
  Clock 
} from 'lucide-react';

export default function TranscribePage() {
  // --- STATE ---
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [language, setLanguage] = useState('auto');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionProgress, setTranscriptionProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [transcriptionResult, setTranscriptionResult] = useState<{
    transcription: string;
    chunks?: any[];
    language: string;
    duration_minutes: number;
    credits_used: number;
    remaining_credits: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- EFFECTS ---
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  // --- HELPERS ---
  const calculateEstimatedCredits = () => {
    if (!selectedFile) return 0;
    if (audioDuration > 0) {
        const minutes = Math.max(1, Math.ceil(audioDuration / 60));
        return minutes * 500;
    }
    const estimatedMinutes = Math.ceil(selectedFile.size / (1024 * 1024)); 
    return estimatedMinutes * 500;
  };

  const validateAndSetFile = (file: File) => {
    if (file.size > 25 * 1024 * 1024) {
      setError('Dosya boyutu 25MB\'dan büyük olamaz.');
      return false;
    }
    
    const allowedTypes = ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/ogg', 'audio/flac', 'audio/m4a'];
    if (!allowedTypes.includes(file.type)) {
      setError('Desteklenen formatlar: WAV, MP3, OGG, FLAC, M4A');
      return false;
    }
    
    if (audioUrl) URL.revokeObjectURL(audioUrl);

    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setSelectedFile(file);
    setAudioDuration(0);
    setError('');
    setTranscriptionResult(null);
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

  const handleDurationChange = (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    setAudioDuration(e.currentTarget.duration);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioDuration(0);
    setTranscriptionResult(null);
    setError('');
    setSuccess('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleTranscribe = async () => {
    if (!selectedFile) {
      setError('Lütfen ses dosyası seçin.');
      return;
    }

    setIsTranscribing(true);
    setError('');
    setSuccess('');
    setTranscriptionProgress(0);
    setTranscriptionResult(null);

    try {
      const formData = new FormData();
      formData.append('audio', selectedFile);
      formData.append('language', language);

      const progressInterval = setInterval(() => {
        setTranscriptionProgress(prev => {
          if (prev >= 90) return prev;
          return prev + 5;
        });
      }, 800);

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 402) {
            setError(`Yetersiz kredi! ${data.error}`);
        } else {
            setError(data.error || 'Deşifre sırasında hata oluştu.');
        }
        setTranscriptionProgress(0);
        return;
      }

      if (data.success) {
        setTranscriptionProgress(100);
        setTranscriptionResult(data.data);
        setSuccess(`Deşifre tamamlandı! ${data.data.credits_used} kredi kullanıldı.`);
      } else {
        setError(data.error || 'Beklenmeyen hata.');
        setTranscriptionProgress(0);
      }

    } catch (error) {
      console.error('Transcription error:', error);
      setError('Sunucu hatası oluştu.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSuccess('Metin panoya kopyalandı!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (error) {
      setError('Kopyalama başarısız.');
    }
  };

  const downloadTranscription = () => {
    if (!transcriptionResult) return;
    const blob = new Blob([transcriptionResult.transcription], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcription-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDuration = (seconds: number) => {
    if (!seconds) return '...';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans">
      
      {/* Header */}
      <header className="border-b border-gray-100 bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
             </div>
             <h1 className="text-lg font-bold tracking-tight text-gray-900 hidden sm:block">Ses Deşifre</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full text-xs font-medium border bg-orange-50 text-orange-700 border-orange-100 flex items-center gap-2">
               <Zap className="w-3 h-3 fill-orange-500 text-orange-500" />
               <span>Dakikası 500 Kredi</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Upload & Settings */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Upload Area */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden p-6">
               <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileAudio className="w-4 h-4" /> Kaynak Dosya
               </h2>

               {!selectedFile ? (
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
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                          <FileAudio className="w-5 h-5 text-gray-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 text-sm truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-gray-500 text-xs flex items-center gap-2">
                            {formatFileSize(selectedFile.size)}
                            {audioDuration > 0 && (
                               <>
                                 <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                 {formatDuration(audioDuration)}
                               </>
                            )}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={clearSelection}
                        disabled={isTranscribing}
                        className="p-2 hover:bg-white text-gray-400 hover:text-red-600 rounded-lg transition-colors border border-transparent hover:border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {audioUrl && (
                      <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                        <audio 
                           ref={audioRef} 
                           controls 
                           src={audioUrl} 
                           onLoadedMetadata={handleDurationChange}
                           className="w-full h-8" 
                        />
                      </div>
                    )}
                  </div>
               )}
            </div>

            {/* Settings & Action */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
               <div className="mb-6">
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide flex items-center gap-2">
                     <Languages className="w-3.5 h-3.5" /> Konuşma Dili
                  </label>
                  <div className="relative">
                     <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg text-sm appearance-none focus:ring-1 focus:ring-black focus:border-black outline-none transition-all cursor-pointer hover:border-gray-300"
                     >
                        <option value="auto">Otomatik Algıla</option>
                        <option value="tr">Türkçe</option>
                        <option value="en">İngilizce</option>
                        <option value="es">İspanyolca</option>
                        <option value="de">Almanca</option>
                        <option value="fr">Fransızca</option>
                     </select>
                     <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                     </div>
                  </div>
               </div>

               {selectedFile && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                     <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tahmini Maliyet</span>
                        <span className="font-bold text-gray-900 text-sm bg-white border border-gray-200 px-2 py-1 rounded">
                           {calculateEstimatedCredits()} Kredi
                        </span>
                     </div>
                  </div>
               )}

               {/* Progress Bar */}
               {isTranscribing && (
                  <div className="mb-6">
                     <div className="flex justify-between text-xs font-medium text-gray-600 mb-2">
                        <span>İşleniyor...</span>
                        <span>{Math.round(transcriptionProgress)}%</span>
                     </div>
                     <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div
                           className="bg-black h-full rounded-full transition-all duration-300 ease-out"
                           style={{ width: `${transcriptionProgress}%` }}
                        />
                     </div>
                  </div>
               )}

               {/* Messages */}
               {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg flex gap-2 text-red-700 text-xs">
                     <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                     <div>{error}</div>
                  </div>
               )}
               {success && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-100 rounded-lg flex gap-2 text-green-700 text-xs">
                     <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                     <div>{success}</div>
                  </div>
               )}

               <button
                  onClick={handleTranscribe}
                  disabled={!selectedFile || isTranscribing}
                  className="w-full py-3 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-sm text-sm"
               >
                  {isTranscribing ? (
                     <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Deşifre Ediliyor...
                     </>
                  ) : (
                     <>
                        <FileText className="w-4 h-4" />
                        Deşifreyi Başlat
                     </>
                  )}
               </button>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 h-full min-h-[500px]">
            {transcriptionResult ? (
               <div className="bg-white rounded-xl border border-gray-200 shadow-sm h-full flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                  {/* Result Header */}
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                     <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600" /> Deşifre Sonucu
                     </h2>
                     <div className="flex gap-2">
                        <button
                           onClick={() => copyToClipboard(transcriptionResult.transcription)}
                           className="p-2 text-gray-500 hover:text-black hover:bg-white border border-transparent hover:border-gray-200 rounded-lg transition-all"
                           title="Kopyala"
                        >
                           <Copy className="w-4 h-4" />
                        </button>
                        <button
                           onClick={downloadTranscription}
                           className="p-2 text-gray-500 hover:text-black hover:bg-white border border-transparent hover:border-gray-200 rounded-lg transition-all"
                           title="İndir"
                        >
                           <Download className="w-4 h-4" />
                        </button>
                     </div>
                  </div>

                  {/* Stats Bar */}
                  <div className="px-6 py-3 border-b border-gray-100 bg-white grid grid-cols-2 gap-4 text-xs">
                     <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Süre: <span className="font-semibold text-gray-900">{transcriptionResult.duration_minutes} dk</span></span>
                     </div>
                     <div className="flex items-center gap-2 text-gray-600">
                        <Zap className="w-3.5 h-3.5" />
                        <span>Kredi: <span className="font-semibold text-gray-900">{transcriptionResult.credits_used}</span></span>
                     </div>
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 overflow-y-auto p-6 bg-white custom-scrollbar">
                     <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap font-mono text-sm">
                        {transcriptionResult.transcription}
                     </div>
                  </div>
               </div>
            ) : (
               <div className="bg-white rounded-xl border border-dashed border-gray-200 h-full min-h-[400px] flex flex-col items-center justify-center p-8 text-center bg-gray-50/30">
                  <div className="w-16 h-16 bg-white border border-gray-100 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                     <FileText className="w-8 h-8 text-gray-300" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Sonuçlar Burada Görünecek</h3>
                  <p className="text-gray-500 text-sm max-w-xs mx-auto leading-relaxed">
                     Dosyanızı yükleyip işlemi başlattığınızda yapay zeka tarafından oluşturulan metin burada belirecektir.
                  </p>
               </div>
            )}
          </div>

        </div>
      </div>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background-color: #cbd5e1; }
      `}</style>
    </div>
  );
}