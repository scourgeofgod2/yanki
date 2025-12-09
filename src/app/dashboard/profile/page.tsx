'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Mail,
  Calendar,
  CreditCard,
  BarChart,
  Settings,
  CheckCircle,
  Crown,
  Zap,
  Clock,
  Shield,
  LogOut
} from 'lucide-react';

interface UserData {
  id: string;
  name: string;
  email: string;
  credits: number;
  plan: string;
  totalGenerations: number;
  createdAt?: string;
  subscriptionStatus?: {
    isActive: boolean;
    remainingDays: number;
    expiresAt: Date | null;
    plan: string;
  };
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (session?.user?.id) {
      fetchUserData();
    }
  }, [session]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user');
      if (response.ok) {
        const data = await response.json();
        setUserData(data.user);
      }
    } catch (error) {
      console.error('Kullanıcı verileri alınamadı:', error);
    } finally {
      setLoading(false);
    }
  };

  // Plan action handler - ödeme sayfasına yönlendir
  const handlePlanAction = (planType: string) => {
    const currentIndex = getCurrentPlanIndex();
    const planIndex = planHierarchy.findIndex(p => p === planType);
    
    // Mevcut plan değilse ödeme sayfasına yönlendir
    if (planIndex !== currentIndex) {
      router.push(`/payment/${planType}`);
    }
  };

  // Plan bazında kredi limitleri
  const getPlanLimits = (plan?: string) => {
    switch(plan) {
      case 'baslangic':
        return { credits: 30000, name: 'Başlangıç' };
      case 'icerik':
        return { credits: 100000, name: 'İçerik Üreticisi' };
      case 'profesyonel':
        return { credits: 250000, name: 'Profesyonel' };
      case 'kurumsal':
        return { credits: 2000000, name: 'Kurumsal' };
      default:
        return { credits: 500, name: 'Ücretsiz' };
    }
  };

  // Plan yönetimi için akıllı sistem (Settings sayfası mantığı)
  const planHierarchy = ['free', 'baslangic', 'icerik', 'profesyonel', 'kurumsal'];
  const planNames: { [key: string]: string } = {
    'free': 'Ücretsiz',
    'baslangic': 'Başlangıç',
    'icerik': 'İçerik Üreticisi',
    'profesyonel': 'Profesyonel',
    'kurumsal': 'Kurumsal'
  };

  const planFeatures: { [key: string]: { characters: string; features: string[]; voiceClones: string; apiAccess: boolean; support: string; commercial: boolean } } = {
    'free': {
      characters: '500',
      voiceClones: '0',
      apiAccess: false,
      support: 'E-posta (Yavaş)',
      commercial: false,
      features: [
        'Temel ses sentezi',
        'Sınırlı karakter',
        '10+ Temel ses',
        'MP3/WAV çıkış'
      ]
    },
    'baslangic': {
      characters: '30,000',
      voiceClones: '3',
      apiAccess: false,
      support: 'E-posta',
      commercial: true,
      features: [
        'Ses klonlama (3 adet)',
        '50+ Premium ses',
        'Ticari kullanım hakkı',
        'E-posta desteği',
        'Gelişmiş ses kalitesi',
        'Batch işleme'
      ]
    },
    'icerik': {
      characters: '100,000',
      voiceClones: '10',
      apiAccess: true,
      support: 'Öncelikli',
      commercial: true,
      features: [
        'Gelişmiş ses sentezi',
        '100+ Premium ses',
        'API erişimi (Sınırlı)',
        'Öncelikli destek',
        'Ticari kullanım',
        'SSML desteği',
        'Toplu işleme',
        'Ses efektleri'
      ]
    },
    'profesyonel': {
      characters: '250,000',
      voiceClones: '25',
      apiAccess: true,
      support: '24/7',
      commercial: true,
      features: [
        'Full API erişimi',
        'Unlimited ses kütüphanesi',
        '24/7 canlı destek',
        'Revizyon hakkı',
        'Özel ses eğitimi',
        'White-label çözüm',
        'Webhook entegrasyonu',
        'Analytics dashboard'
      ]
    },
    'kurumsal': {
      characters: '2,000,000',
      voiceClones: 'Sınırsız',
      apiAccess: true,
      support: 'Dedicated',
      commercial: true,
      features: [
        'Özel entegrasyon',
        'Dedicated hesap yöneticisi',
        'Custom AI model training',
        'SLA garantisi',
        'On-premise deployment',
        'Enterprise güvenlik',
        'Bulk API limitleri',
        'Özel fiyatlandırma'
      ]
    }
  };

  const getCurrentPlanIndex = () => {
    return planHierarchy.findIndex(p => p === (userData?.plan || 'free'));
  };

  const getButtonText = (plan: string) => {
    const currentIndex = getCurrentPlanIndex();
    const planIndex = planHierarchy.findIndex(p => p === plan);
    
    if (planIndex === currentIndex) return 'Mevcut Plan';
    if (planIndex < currentIndex) return 'Pakete Düş';
    return 'Yükselt';
  };

  const getButtonColor = (plan: string) => {
    const currentIndex = getCurrentPlanIndex();
    const planIndex = planHierarchy.findIndex(p => p === plan);
    
    if (planIndex === currentIndex) return 'bg-gray-200 text-gray-600 cursor-not-allowed';
    if (planIndex < currentIndex) return 'bg-orange-600 hover:bg-orange-700 text-white';
    return 'bg-blue-600 hover:bg-blue-700 text-white';
  };

  const planLimits = getPlanLimits(userData?.plan);
  const maxCredits = planLimits.credits;
  const currentCredits = userData?.credits || 0; // API'den gelen güncel kredi
  const usagePercentage = Math.min(100, (currentCredits / maxCredits) * 100);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FDFDFD]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-4 text-slate-500 text-sm">Profil yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans">
      
      {/* Header */}
      <header className="border-b border-gray-100 bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <User className="w-5 h-5 text-gray-500" />
            Hesap ve Ayarlar
          </h1>
          <div className="flex items-center gap-2">
             <div className="text-xs font-mono text-gray-500 bg-gray-50 px-3 py-1.5 rounded border border-gray-100">
               ID: {userData?.id?.substring(0, 8) || '...'}
             </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
        
        {/* Top Section: User Info & Usage Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
           
           {/* Left: User Profile Card */}
           <div className="md:col-span-4 bg-white border border-gray-200 rounded-xl p-6 shadow-sm h-full flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                 <div className="w-16 h-16 bg-slate-900 text-white rounded-full flex items-center justify-center text-2xl font-bold shrink-0">
                    {(userData?.name || session?.user?.name || 'U').charAt(0).toUpperCase()}
                 </div>
                 <div className="overflow-hidden">
                    <h2 className="text-lg font-bold text-slate-900 truncate">
                       {userData?.name || session?.user?.name || 'Kullanıcı'}
                    </h2>
                    <p className="text-sm text-slate-500 truncate flex items-center gap-1.5">
                       <Mail className="w-3.5 h-3.5" />
                       {userData?.email || session?.user?.email}
                    </p>
                 </div>
              </div>

              <div className="mt-auto space-y-4 pt-6 border-t border-gray-100">
                 <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Mevcut Plan</span>
                    <span className={`text-sm font-bold px-2 py-0.5 rounded capitalize ${
                       userData?.plan === 'free' ? 'bg-gray-100 text-gray-700' : 'bg-slate-900 text-white'
                    }`}>
                       {planLimits.name}
                    </span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Üyelik Tarihi</span>
                    <span className="text-sm text-slate-700 font-medium">
                       {new Date().toLocaleDateString('tr-TR')}
                    </span>
                 </div>
                 
                 {/* Abonelik Durumu */}
                 {userData?.subscriptionStatus?.isActive && (
                    <div className="flex justify-between items-center">
                       <span className="text-sm text-slate-500">Abonelik Durumu</span>
                       <div className="text-right">
                          <span className="text-sm text-slate-700 font-medium">
                             {userData.subscriptionStatus.remainingDays} gün kaldı
                          </span>
                          {userData.subscriptionStatus.remainingDays <= 7 && (
                             <div className="text-xs text-orange-600">Yenilenme zamanı yaklaşıyor!</div>
                          )}
                       </div>
                    </div>
                 )}
              </div>
           </div>

           {/* Right: Usage Statistics */}
           <div className="md:col-span-8 bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col justify-center">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <BarChart className="w-4 h-4 text-slate-500" />
                    Kullanım Özeti
                    {userData?.subscriptionStatus?.isActive && userData?.subscriptionStatus.remainingDays <= 3 && (
                       <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-semibold">
                          {userData.subscriptionStatus.remainingDays} gün!
                       </span>
                    )}
                 </h3>
                 {userData?.plan === 'free' && (
                    <Link href="/pricing" className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                       Limitleri Arttır
                    </Link>
                 )}
              </div>

              <div className="space-y-8">
                 {/* Credit Bar */}
                 <div>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-sm font-medium text-slate-600">Kredi Bakiyesi</span>
                       <div className="text-right">
                          <span className="text-2xl font-bold text-slate-900">{currentCredits.toLocaleString()}</span>
                          <span className="text-sm text-slate-400 font-medium mx-1">/</span>
                          <span className="text-sm text-slate-500">{maxCredits.toLocaleString()}</span>
                       </div>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                       <div
                          className={`h-full rounded-full transition-all duration-500 ${
                             userData?.plan === 'free' ? 'bg-orange-500' : 'bg-slate-900'
                          }`}
                          style={{ width: `${usagePercentage}%` }}
                       ></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2 text-right">
                       %{(usagePercentage).toFixed(1)} doluluk oranı
                    </p>
                 </div>

                 {/* Enhanced Stats Grid */}
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                       <div className="flex items-center gap-2 mb-1 text-blue-600">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs font-semibold">Toplam Üretim</span>
                       </div>
                       <div className="text-lg font-bold text-blue-900">{userData?.totalGenerations || 0}</div>
                       <div className="text-xs text-blue-500">ses dosyası</div>
                    </div>
                    
                    <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                       <div className="flex items-center gap-2 mb-1 text-green-600">
                          <Shield className="w-4 h-4" />
                          <span className="text-xs font-semibold">Hesap</span>
                       </div>
                       <div className="text-sm font-bold text-green-700 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Aktif
                       </div>
                       <div className="text-xs text-green-500">doğrulanmış</div>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200">
                       <div className="flex items-center gap-2 mb-1 text-purple-600">
                          <Zap className="w-4 h-4" />
                          <span className="text-xs font-semibold">Plan</span>
                       </div>
                       <div className="text-sm font-bold text-purple-900">{planLimits.name}</div>
                       <div className="text-xs text-purple-500">aktif paket</div>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200">
                       <div className="flex items-center gap-2 mb-1 text-orange-600">
                          <Crown className="w-4 h-4" />
                          <span className="text-xs font-semibold">Kalan Süre</span>
                       </div>
                       <div className="text-lg font-bold text-orange-900">
                          {userData?.subscriptionStatus?.isActive
                             ? `${userData.subscriptionStatus.remainingDays}g`
                             : '∞'
                          }
                       </div>
                       <div className="text-xs text-orange-500">abonelik</div>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        {/* Upgrade / Pricing Section */}
        <section>
           <div className="flex items-center justify-between mb-6">
              <div>
                 <h3 className="text-xl font-bold text-slate-900">Planlar</h3>
                 <p className="text-sm text-slate-500 mt-1">İhtiyacınıza uygun paketi seçin</p>
              </div>
              <Link href="/pricing" className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
                 Tüm Detaylar
              </Link>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              {/* Başlangıç */}
              <div className={`border rounded-xl p-5 hover:border-gray-300 transition-all ${
                 userData?.plan === 'baslangic'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white'
              }`}>
                 <div className="flex items-center gap-2 mb-3">
                    <Zap className={`w-4 h-4 ${
                       userData?.plan === 'baslangic' ? 'text-blue-600' : 'text-slate-400'
                    }`} />
                    <h4 className={`font-bold ${
                       userData?.plan === 'baslangic' ? 'text-blue-700' : 'text-slate-700'
                    }`}>Başlangıç</h4>
                    {userData?.plan === 'baslangic' && (
                       <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">MEVCUT</span>
                    )}
                 </div>
                 <div className={`text-2xl font-bold mb-1 ${
                    userData?.plan === 'baslangic' ? 'text-blue-700' : 'text-slate-900'
                 }`}>
                    ₺89<span className="text-sm font-normal text-slate-400">/ay</span>
                 </div>
                 <p className="text-xs text-slate-500 mb-4">30.000 karakter/ay</p>
                 <button
                    disabled={userData?.plan === 'baslangic'}
                    onClick={() => handlePlanAction('baslangic')}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                       userData?.plan === 'baslangic'
                          ? 'bg-gray-200 text-gray-600 cursor-not-allowed'
                          : getButtonColor('baslangic')
                    }`}
                 >
                    {getButtonText('baslangic')}
                 </button>
              </div>

              {/* İçerik Üreticisi (Popüler) */}
              <div className={`border rounded-xl p-5 relative transition-all ${
                 userData?.plan === 'icerik'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-900 bg-slate-900 text-white shadow-lg transform md:-translate-y-2'
              }`}>
                 {userData?.plan !== 'icerik' && (
                    <div className="absolute top-0 right-0 bg-white text-slate-900 text-[10px] font-bold px-2 py-1 rounded-bl-lg rounded-tr-lg">
                       POPÜLER
                    </div>
                 )}
                 {userData?.plan === 'icerik' && (
                    <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg rounded-tr-lg">
                       MEVCUT
                    </div>
                 )}
                 <div className="flex items-center gap-2 mb-3">
                    <Crown className={`w-4 h-4 ${
                       userData?.plan === 'icerik' ? 'text-blue-600' : 'text-yellow-400'
                    }`} />
                    <h4 className={`font-bold ${
                       userData?.plan === 'icerik' ? 'text-blue-700' : 'text-white'
                    }`}>İçerik Üreticisi</h4>
                 </div>
                 <div className={`text-2xl font-bold mb-1 ${
                    userData?.plan === 'icerik' ? 'text-blue-700' : 'text-white'
                 }`}>
                    ₺199<span className={`text-sm font-normal ${
                       userData?.plan === 'icerik' ? 'text-blue-400' : 'text-gray-400'
                    }`}>/ay</span>
                 </div>
                 <p className={`text-xs mb-4 ${
                    userData?.plan === 'icerik' ? 'text-blue-500' : 'text-gray-400'
                 }`}>100.000 karakter/ay</p>
                 <button
                    disabled={userData?.plan === 'icerik'}
                    onClick={() => handlePlanAction('icerik')}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                       userData?.plan === 'icerik'
                          ? 'bg-gray-200 text-gray-600 cursor-not-allowed'
                          : userData?.plan === 'icerik'
                             ? 'bg-gray-200 text-gray-600 cursor-not-allowed'
                             : 'bg-white text-slate-900 hover:bg-gray-100'
                    }`}
                 >
                    {getButtonText('icerik')}
                 </button>
              </div>

              {/* Profesyonel */}
              <div className={`border rounded-xl p-5 hover:border-gray-300 transition-all ${
                 userData?.plan === 'profesyonel'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white'
              }`}>
                 <div className="flex items-center gap-2 mb-3">
                    <Settings className={`w-4 h-4 ${
                       userData?.plan === 'profesyonel' ? 'text-blue-600' : 'text-slate-400'
                    }`} />
                    <h4 className={`font-bold ${
                       userData?.plan === 'profesyonel' ? 'text-blue-700' : 'text-slate-700'
                    }`}>Profesyonel</h4>
                    {userData?.plan === 'profesyonel' && (
                       <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">MEVCUT</span>
                    )}
                 </div>
                 <div className={`text-2xl font-bold mb-1 ${
                    userData?.plan === 'profesyonel' ? 'text-blue-700' : 'text-slate-900'
                 }`}>
                    ₺399<span className="text-sm font-normal text-slate-400">/ay</span>
                 </div>
                 <div className="text-xs text-slate-500 mb-3 space-y-1">
                    <p>📝 {planFeatures.profesyonel.characters} karakter/ay</p>
                    <p>🎤 {planFeatures.profesyonel.voiceClones} ses klonlama</p>
                    <p>🔌 Deşifre Özelliği</p>
                    <p>🆘 {planFeatures.profesyonel.support} destek</p>
                    <p className="text-purple-600">💎 Premium özellikler</p>
                 </div>
                 <button
                    disabled={userData?.plan === 'profesyonel'}
                    onClick={() => handlePlanAction('profesyonel')}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                       userData?.plan === 'profesyonel'
                          ? 'bg-gray-200 text-gray-600 cursor-not-allowed'
                          : getButtonColor('profesyonel')
                    }`}
                 >
                    {getButtonText('profesyonel')}
                 </button>
              </div>

              {/* Kurumsal */}
              <div className={`border rounded-xl p-5 hover:border-gray-300 transition-all ${
                 userData?.plan === 'kurumsal'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white'
              }`}>
                 <div className="flex items-center gap-2 mb-3">
                    <Crown className={`w-4 h-4 ${
                       userData?.plan === 'kurumsal' ? 'text-blue-600' : 'text-slate-400'
                    }`} />
                    <h4 className={`font-bold ${
                       userData?.plan === 'kurumsal' ? 'text-blue-700' : 'text-slate-700'
                    }`}>Kurumsal</h4>
                    {userData?.plan === 'kurumsal' && (
                       <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">MEVCUT</span>
                    )}
                 </div>
                 <div className={`text-2xl font-bold mb-1 ${
                    userData?.plan === 'kurumsal' ? 'text-blue-700' : 'text-slate-900'
                 }`}>
                    ₺2,999<span className="text-sm font-normal text-slate-400">/ay</span>
                 </div>
                 <div className="text-xs text-slate-500 mb-3 space-y-1">
                    <p>📝 {planFeatures.kurumsal.characters} karakter/ay</p>
                    <p>🎤 {planFeatures.kurumsal.voiceClones} ses klonlama</p>
                    <p>🏢 Kurumsal çözümler</p>
                    <p>👨‍💼 {planFeatures.kurumsal.support} destek</p>
                    <p className="text-yellow-600">👑 Enterprise seviye</p>
                 </div>
                 <button
                    disabled={userData?.plan === 'kurumsal'}
                    onClick={() => handlePlanAction('kurumsal')}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors ${
                       userData?.plan === 'kurumsal'
                          ? 'bg-gray-200 text-gray-600 cursor-not-allowed'
                          : getButtonColor('kurumsal')
                    }`}
                 >
                    {getButtonText('kurumsal')}
                 </button>
              </div>

           </div>
        </section>

      </div>
    </div>
  );
}