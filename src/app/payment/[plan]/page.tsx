'use client';

import React, { useState, use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArrowLeft, CreditCard, Copy, Check, AlertCircle, Phone, Package, Heart, Building, Star, Trophy, Zap, Target } from 'lucide-react';
import Navbar from '@/components/Navbar';

// Paket bilgileri
const planData = {
  'baslangic': {
    id: 'baslangic',
    name: 'Başlangıç Paketi',
    price: 89,
    yearlyPrice: 712,
    characters: 30000,
    voiceClones: 5,
    description: 'Hobiler ve küçük projeler için ideal başlangıç paketi',
    features: [
      '30,000 karakter/ay (~36 dakika ses/ay)',
      '5 ses klonlama hakkı',
      '20+ dil desteği',
      'Temel kalite (22kHz)',
      'MP3, WAV format desteği',
      'Email destek',
      'Ticari kullanım hakkı'
    ]
  },
  'icerik': {
    id: 'icerik',
    name: 'İçerik Üreticisi',
    price: 199,
    yearlyPrice: 1592,
    characters: 100000,
    voiceClones: 10,
    description: 'Düzenli içerik üreticileri için',
    features: [
      '100,000 karakter/ay (~120 dakika ses/ay)',
      '10 ses klonlama hakkı',
      '20+ dil desteği',
      'Yüksek kalite (44kHz)',
      'Tüm formatlar (MP3, WAV, OGG)',
      'SSML desteği ile gelişmiş kontrol',
      'Toplu metin işleme',
      'Öncelik email destek',
      'Ticari kullanım hakkı'
    ]
  },
  'profesyonel': {
    id: 'profesyonel',
    name: 'Profesyonel',
    price: 399,
    yearlyPrice: 3192,
    characters: 250000,
    voiceClones: 20,
    description: 'Profesyonel kullanım için en iyi seçim',
    features: [
      '250,000 karakter/ay (~300 dakika ses/ay)',
      '20 ses klonlama hakkı',
      '20+ dil desteği',
      'Stüdyo kalite (48kHz)',
      'Tüm premium formatlar',
      'Gelişmiş SSML ve duygu kontrolü',
      'Toplu işleme ve API erişimi',
      'Öncelik destek (24 saat içinde yanıt)',
      'Ticari kullanım ve revizyon hakkı',
      'Custom voice training'
    ]
  },
  'kurumsal': {
    id: 'kurumsal',
    name: 'Kurumsal',
    price: 2999,
    yearlyPrice: 23992,
    characters: 2000000,
    voiceClones: 50,
    description: 'Büyük ölçekli işletmeler için tam çözüm',
    features: [
      '2,000,000 karakter/ay (~2400 dakika ses/ay)',
      '50 ses klonlama hakkı',
      'Tüm dünya dillerinde destek',
      'Broadcast kalite (48kHz+)',
      'Özel format desteği',
      'Advanced AI ses klonlama',
      'Unlimited API calls',
      '7/24 premium destek',
      'SLA garantisi (%99.9 uptime)',
      'Özel entegrasyon desteği',
      'Dedicated account manager',
      'Custom AI model training',
      'White-label çözümü'
    ]
  }
};

// Banka bilgileri
const bankOptions = [
  {
    id: 'akbank',
    name: 'Akbank',
    iban: 'TR43 0004 6012 7788 8000 2227 33',
    accountName: 'Burak İlk'
  },
  {
    id: 'ziraat',
    name: 'Ziraat Bankası',
    iban: 'TR31 0001 0024 2373 3096 7350 11',
    accountName: 'Burak İlk'
  },
  {
    id: 'garanti',
    name: 'Garanti BBVA',
    iban: 'TR27 0006 2001 4780 0006 6276 45',
    accountName: 'Burak İlk'
  },
  {
    id: 'qnb',
    name: 'QNB Finansbank',
    iban: 'TR73 0011 1000 0000 0105 5292 77',
    accountName: 'Burak İlk'
  }
];

interface PaymentPageProps {
  params: Promise<{ plan: string }>;
}

export default function PaymentPage({ params }: PaymentPageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [step, setStep] = useState(1); // 1: Ödeme Yöntemi, 2: IBAN Bilgileri, 3: Ödeme Bildirimi
  const [isYearly, setIsYearly] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [selectedBank, setSelectedBank] = useState(bankOptions[0]);
  const [couponCode, setCouponCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    amount: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const plan = planData[resolvedParams.plan as keyof typeof planData];
  
  // Kullanıcı giriş yapmış mı kontrol et
  useEffect(() => {
    if (status === 'loading') return; // Still loading
    
    if (!session) {
      router.push('/login');
      return;
    }
    
    // Session varsa email'i otomatik doldur
    setFormData(prev => ({
      ...prev,
      email: session.user?.email || '',
      name: session.user?.name || ''
    }));
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!plan) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Paket Bulunamadı</h1>
          <button 
            onClick={() => router.push('/pricing')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Fiyatlandırmaya Dön
          </button>
        </div>
      </div>
    );
  }

  // Kupon indirimini hesapla
  const basePrice = isYearly ? plan.yearlyPrice : plan.price;
  const discountAmount = couponCode === 'YANKI20' ? Math.round(basePrice * 0.20) : 0;
  const currentPrice = basePrice - discountAmount;

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Kopyalama hatası:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Form validation - amount otomatik olarak currentPrice
    if (!formData.name || !formData.email) {
      alert('Lütfen tüm alanları doldurun.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/payment-notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: formData.name,
          email: formData.email,
          plan: plan.id,
          amount: currentPrice
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setSubmitted(true);
      } else {
        alert(result.error || 'Bir hata oluştu. Lütfen tekrar deneyin.');
      }
    } catch (error) {
      console.error('Payment notification error:', error);
      alert('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      
      {/* Başarı Mesajı */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-blue-900">🎉 Harika Bir İş Yaptın!</h3>
            <p className="text-blue-700">En kaliteli ses teknolojisini en uygun fiyata seçtin</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="bg-white/50 rounded-lg p-3 text-center">
            <Star className="w-5 h-5 text-blue-600 mx-auto mb-1" />
            <div className="text-sm font-medium text-blue-900">Piyasanın En İyisi</div>
          </div>
          <div className="bg-white/50 rounded-lg p-3 text-center">
            <Target className="w-5 h-5 text-blue-600 mx-auto mb-1" />
            <div className="text-sm font-medium text-blue-900">%80 Daha Ucuz</div>
          </div>
          <div className="bg-white/50 rounded-lg p-3 text-center">
            <Zap className="w-5 h-5 text-blue-600 mx-auto mb-1" />
            <div className="text-sm font-medium text-blue-900">Anında Aktif</div>
          </div>
        </div>
      </div>

      {/* Kupon Kodu */}
      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-3 mb-3">
            <Heart className="w-5 h-5 text-blue-500" />
            <span className="font-medium text-slate-900">Kupon Kodu</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-black"
              placeholder="Kupon kodunu girin (örn: YANKI20)"
            />
            <button
              onClick={() => {
                if (couponCode === 'YANKI20') {
                  alert('🎉 YANKI20 kodu uygulandı! %20 indirim alacaksınız.');
                } else if (couponCode) {
                  alert('❌ Geçersiz kupon kodu');
                } else {
                  alert('⚠️ Lütfen bir kupon kodu girin');
                }
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition whitespace-nowrap"
            >
              Uygula
            </button>
          </div>
          {couponCode === 'YANKI20' && (
            <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 text-green-700 text-sm">
                <Check size={16} />
                <span className="font-medium">YANKI20 kupon kodu uygulandı - %20 indirim!</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sepet Tutarı */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
        <div className="flex justify-between items-center text-sm text-slate-800">
          <span>Paket Fiyatı</span>
          <span>{basePrice.toLocaleString('tr-TR')}.00₺</span>
        </div>
        {couponCode === 'YANKI20' && (
          <div className="flex justify-between items-center text-sm text-green-600">
            <span>YANKI20 İndirimi (%20)</span>
            <span>-{discountAmount.toLocaleString('tr-TR')}.00₺</span>
          </div>
        )}
        <div className="flex justify-between items-center text-sm text-slate-800">
          <span>Komisyon</span>
          <span className="text-green-600 font-medium">0.00₺ 🎉</span>
        </div>
        <div className="flex justify-between items-center font-medium text-slate-900 text-lg border-t pt-3">
          <span>Genel Toplam</span>
          <span className="text-blue-600">{currentPrice.toLocaleString('tr-TR')}.00₺</span>
        </div>
        {couponCode === 'YANKI20' && (
          <div className="bg-green-50 rounded-lg p-2 text-center">
            <span className="text-green-700 font-medium text-sm">
              🎉 {discountAmount.toLocaleString('tr-TR')}₺ tasarruf ediyorsunuz!
            </span>
          </div>
        )}
      </div>

      {/* Ödeme Yöntemleri */}
      <div className="space-y-4">
        {/* EFT/Havale - Aktif */}
        <div 
          onClick={() => setPaymentMethod('eft')}
          className={`bg-white rounded-2xl border-2 transition cursor-pointer ${
            paymentMethod === 'eft' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'
          }`}
        >
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building className="w-6 h-6 text-blue-500" />
              <div>
                <div className="font-medium text-slate-900">Havale/EFT - Otomatik Onay</div>
                <div className="text-sm text-blue-600">Komisyonsuz Banka Transferi ✨</div>
              </div>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              paymentMethod === 'eft' ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
            }`}>
              {paymentMethod === 'eft' && <Check size={12} className="text-white" />}
            </div>
          </div>
        </div>

        {/* Kredi Kartı - Yakında */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 opacity-60">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-slate-400" />
              <div>
                <div className="font-medium text-slate-700 flex items-center gap-2">
                  Kredi ve Banka Kartı
                  <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2 py-1 rounded">
                    Yakında
                  </span>
                </div>
                <div className="text-sm text-slate-600">Tüm Kartlar ile 3D Güvenli Ödeme</div>
              </div>
            </div>
            <div className="w-5 h-5 rounded-full border-2 border-slate-300"></div>
          </div>
        </div>
      </div>

      {/* Devam Et Butonu */}
      <button
        onClick={() => paymentMethod === 'eft' && setStep(2)}
        disabled={!paymentMethod || paymentMethod !== 'eft'}
        className={`w-full py-4 rounded-2xl font-medium text-white transition ${
          paymentMethod === 'eft' 
            ? 'bg-blue-600 hover:bg-blue-700' 
            : 'bg-slate-300 cursor-not-allowed'
        }`}
      >
        Devam Et
      </button>

      {/* Kişisel Bilgiler */}
      <div className="text-center text-slate-700 text-sm font-medium">
        Kişisel Bilgiler
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      
      {/* Banka Seçimi */}
      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-medium text-slate-900 flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-600" />
            Banka Seçin
          </h3>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {bankOptions.map((bank) => (
            <div 
              key={bank.id}
              onClick={() => setSelectedBank(bank)}
              className={`p-3 rounded-lg border-2 cursor-pointer transition ${
                selectedBank.id === bank.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-medium text-slate-900">{bank.name}</div>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  selectedBank.id === bank.id ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
                }`}>
                  {selectedBank.id === bank.id && <Check size={10} className="text-white" />}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* IBAN Bilgileri */}
      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building className="w-5 h-5 text-green-600" />
            <span className="font-medium text-slate-900">IBAN - {selectedBank.name}</span>
          </div>
          <button
            onClick={() => handleCopy(selectedBank.iban)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
            title="IBAN'ı Kopyala"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">IBAN Numarası</label>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 font-mono text-lg font-bold text-green-900">
              {selectedBank.iban}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Alıcı Adı</label>
            <div className="bg-slate-100 rounded-lg p-3 font-medium text-slate-900">
              {selectedBank.accountName}
            </div>
          </div>
        </div>
      </div>

      {/* Önemli Bilgilendirme */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-yellow-900 mb-2">Önemli Bilgilendirme</h4>
            <p className="text-yellow-700 text-sm mb-2">
              Lütfen <strong>{currentPrice.toLocaleString('tr-TR')}.00₺ TRY</strong> tutarındaki ödemeyi yukarıdaki hesap bilgilerine eksiksiz şekilde EFT/Havale yapın.
            </p>
            <p className="text-yellow-700 text-sm">
              İşlem sonrası alt bölüme gönderen banka hesap sahibi adını girin. Siparişiniz otomatik onaylanacaktır.
            </p>
          </div>
        </div>
      </div>

      {/* Gönderen Hesap */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Gönderen Hesap Adı <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          placeholder="Adınız Soyadınız"
        />
        <p className="text-yellow-600 text-xs mt-2 flex items-center gap-1">
          <AlertCircle size={12} />
          Bu alana sadece banka hesap sahibi adını giriniz. Aksi halde ödeme beklemede kalır.
        </p>
      </div>

      {/* Ödeme Özeti */}
      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-medium text-blue-600">Ödeme Özeti</h3>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-slate-800">Toplam Tutar</span>
            <span className="font-medium text-slate-900">{currentPrice.toLocaleString('tr-TR')}.00₺</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-800">Banka</span>
            <span className="font-medium text-slate-900">{selectedBank.name}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-800">Para Birimi</span>
            <span className="font-medium text-slate-900">TRY</span>
          </div>
        </div>
      </div>

      {/* Butonlar */}
      <div className="flex gap-3">
        <button
          onClick={() => setStep(1)}
          className="flex-1 py-4 rounded-2xl font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 transition flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} />
          Siparişe Dön
        </button>
        <button
          onClick={() => setStep(3)}
          className="flex-1 py-4 rounded-2xl font-medium text-white bg-blue-600 hover:bg-blue-700 transition flex items-center justify-center gap-2"
        >
          Ödemeyi Onayla
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      {!submitted ? (
        <>
          {/* Ödeme Bilgileri */}
          <div className="bg-white rounded-2xl border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center gap-3">
              <Check className="w-5 h-5 text-green-600" />
              <span className="font-medium text-slate-900">Ödeme Bilgileri</span>
            </div>
            <div className="p-4 bg-blue-50">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-blue-900 mb-1">Son Adım! 🎉</h4>
                  <p className="text-blue-700 text-sm">
                    Ödemeyi yaptıktan sonra aşağıdaki formu doldurun. Hesabınız anında aktif olacak!
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Seçtiğiniz Banka:
                </label>
                <div className="bg-slate-100 rounded-lg p-3 font-medium text-slate-900">
                  {selectedBank.name} - {selectedBank.iban}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Ödenecek Tutar:
                </label>
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <span className="text-2xl font-bold text-green-700">
                    ₺{currentPrice.toLocaleString('tr-TR')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Kazanımlar */}
          <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
            <h3 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Artık Bunlara Sahipsin! 🚀
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {plan.features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-start gap-2">
                  <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-green-800 text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ödeme Bildirimi */}
          <div className="bg-white rounded-2xl border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center gap-3">
              <Package className="w-5 h-5 text-purple-600" />
              <span className="font-medium text-slate-900">Ödeme Bildirimi</span>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Ad Soyad <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Adınızı ve soyadınızı girin"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  E-mail Adresi <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  readOnly
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-3 text-slate-700 cursor-not-allowed"
                  placeholder="email@example.com"
                />
                <p className="text-xs text-slate-700 mt-1">
                  E-mail adresi hesabınızdan otomatik olarak doldurulmuştur.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Gönderiliyor...' : 'Ödeme Bildirimi Yap 🚀'}
              </button>
            </form>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">🎉 Bildirim Gönderildi!</h3>
            <p className="text-slate-800 mb-4">
              Ödeme bildiriminiz başarıyla gönderildi. Kısa süre içinde hesabınız aktif edilecek ve premium özellikler kullanılabilir olacak.
            </p>
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <p className="text-blue-800 text-sm font-medium">
                ✨ Artık {plan.name} paketinin tüm özelliklerinden yararlanabileceksiniz!
              </p>
            </div>
            <button
              onClick={() => router.push('/dashboard')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Panele Git
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-6 py-12">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => step === 1 ? router.back() : setStep(step - 1)}
            className="p-2 hover:bg-white rounded-lg border border-slate-200 transition"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Ödeme Sayfası</h1>
            <p className="text-slate-800">{plan.name} paketi için ödeme işlemleri</p>
          </div>
        </div>

        {/* Paket Bilgisi */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Package className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-slate-900">Seçtiğiniz Paket</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sol: Plan Bilgisi ve Fiyat */}
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{plan.name}</h3>
              <p className="text-slate-800 text-sm mb-4">{plan.description}</p>
              
              {/* Billing Toggle */}
              <div className="flex items-center gap-4 mb-4">
                <span className={`text-sm ${!isYearly ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
                  Aylık
                </span>
                <button
                  onClick={() => setIsYearly(!isYearly)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isYearly ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isYearly ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <div className="flex items-center gap-2">
                  <span className={`text-sm ${isYearly ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
                    Yıllık
                  </span>
                  {isYearly && (
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">
                      %20 İNDİRİM!
                    </span>
                  )}
                </div>
              </div>

              <div className="text-3xl font-bold text-blue-600">
                ₺{currentPrice.toLocaleString('tr-TR')}
                <span className="text-lg text-slate-700 font-normal">/{isYearly ? 'yıl' : 'ay'}</span>
              </div>
            </div>

            {/* Sağ: Plan Özellikleri */}
            <div>
              <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                Paket Özellikleri
              </h4>
              <div className="space-y-2">
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              
              {/* Öne Çıkan Özellikler */}
              <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-900">Öne Çıkan Avantajlar</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="text-blue-700">🎤 {plan.voiceClones} Ses Klonlama</div>
                  <div className="text-blue-700">📝 {plan.characters.toLocaleString('tr-TR')} Karakter</div>
                  <div className="text-blue-700">⚡ Anında Aktivasyon</div>
                  <div className="text-blue-700">✅ Ticari Kullanım</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Steps */}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        
      </div>
    </div>
  );
}