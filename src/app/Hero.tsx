'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  ArrowRight, Play, Mic, Volume2, Pause, Loader2,
  FileText, Users, Video, Languages, Download, ChevronDown,
  Crown, Zap, TrendingUp, RefreshCw, CheckCircle, AlertCircle
} from 'lucide-react';
import axios from 'axios';
import Navbar from '@/components/Navbar';

// DEMO VOICES
const DEMO_VOICES = [
  {
    id: "English_Trustworth_Man",
    name: "Erkek Ses",
    demoFile: "1.mp3"
  },
  {
    id: "English_Graceful_Lady",
    name: "Kadın Ses",
    demoFile: "2.mp3"
  }
];

// VOICE CLONE DEMO DATA
const VOICE_CLONE_CELEBRITIES = [
  {
    id: 'ornek-ses-1',
    name: 'Örnek Ses 1',
    category: 'Erkek Ses',
    avatar: '/data/images/avatars/example-voice-1.jpg',
    originalAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-01-reference.mp3',
    cloneAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-01-generated-1.mp3',
    demoText: 'Merhaba, bu Örnek Ses 1 ile yapılmış bir demo seslendirmedir. Ses klonlama teknolojimizin gücünü deneyimleyin.'
  },
  {
    id: 'ornek-ses-2',
    name: 'Örnek Ses 2',
    category: 'Erkek Ses',
    avatar: '/data/images/avatars/example-voice-2.jpg',
    originalAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-02-reference.mp3',
    cloneAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-02-generated-1.mp3',
    demoText: 'Bu Örnek Ses 2 ile oluşturulmuş bir seslendirilmiş metindir. Doğal ve akıcı konuşma deneyimi yaşayın.'
  },
  {
    id: 'ornek-ses-3',
    name: 'Örnek Ses 3',
    category: 'Erkek Ses',
    avatar: '/data/images/avatars/example-voice-3.jpg',
    originalAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-03-reference.mp3',
    cloneAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-03-generated-1.mp3',
    demoText: 'Örnek Ses 3 ile yapay zeka destekli seslendirme hizmetimizi test edebilirsiniz. Kaliteli ses klonlama için buradayız.'
  },
  {
    id: 'ornek-ses-4',
    name: 'Örnek Ses 4',
    category: 'İngilizce Erkek Ses',
    avatar: '/data/images/avatars/example-voice-4.jpg',
    originalAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-04-reference.mp3',
    cloneAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-04-generated-1.mp3',
    demoText: 'This is a demonstration with Example Voice 4. Experience the power of our AI voice cloning technology in English.'
  },
  {
    id: 'ornek-ses-5',
    name: 'Örnek Ses 5',
    category: 'İngilizce Erkek Ses',
    avatar: '/data/images/avatars/example-voice-5.jpg',
    originalAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-05-reference.mp3',
    cloneAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-05-generated-1.mp3',
    demoText: 'Here is Example Voice 5 showcasing our advanced voice cloning capabilities. Natural and fluent speech synthesis.'
  },
  {
    id: 'ornek-ses-6',
    name: 'Örnek Ses 6',
    category: 'İngilizce Kadın Ses',
    avatar: '/data/images/avatars/example-voice-6.jpg',
    originalAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-06-reference.mp3',
    cloneAudio: 'https://cdn.myshell.ai/audio/opensource/accurate-tone-color-cloning/20231202/task-1-06-generated-1.mp3',
    demoText: 'Welcome to Example Voice 6. This female voice demonstrates our high-quality voice cloning technology in English.'
  }
];

// Navigation Authentication
function AuthButtons() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="flex items-center gap-3">
        <div className="w-20 h-8 bg-gray-200 animate-pulse rounded-lg"></div>
        <div className="w-16 h-8 bg-gray-200 animate-pulse rounded-lg"></div>
      </div>
    );
  }

  if (session) {
    return (
      <div className="flex items-center gap-4 text-sm">
        <Link href="/dashboard" className="font-medium text-gray-600 hover:text-gray-900 transition">
          Panele Git
        </Link>
        <Link href="/api/auth/signout" className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition">
          Çıkış Yap
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <Link href="/login" className="font-medium text-gray-600 hover:text-gray-900 transition">
        Giriş Yap
      </Link>
      <Link href="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
        Ücretsiz Dene
      </Link>
    </div>
  );
}

// Demo Content for Different Tabs
const DEMO_CONTENT = {
  'SESLENDIRME': {
    title: 'Metni Sese Dönüştürün',
    description: 'Aşağıdaki metni seçtiğiniz sesle dinleyin',
    text: 'Bir varmış, bir yokmuş. Eski zamanlarda, büyülü bir ormanda yaşayan küçük bir kız varmış. Bu kız her gün ormanda dolaşır, çiçeklerle konuşur, kuşlarla şarkı söylerdi. Bir gün, ormanda daha önce hiç görmediği altın renginde parlayan bir ağaç keşfetti. Bu ağacın altında küçük bir sandık vardı ve sandığın içinden hafif bir müzik sesi geliyordu...',
    audioFile: '/audio/hikaye.mp3',
    showTextarea: true,
    categories: [
      { name: 'Bir hikaye anlat', audio: '/audio/hikaye.mp3', text: 'Bir varmış, bir yokmuş. Eski zamanlarda, büyülü bir ormanda yaşayan küçük bir kız varmış. Bu kız her gün ormanda dolaşır, çiçeklerle konuşur, kuşlarla şarkı söylerdi. Bir gün, ormanda daha önce hiç görmediği altın renginde parlayan bir ağaç keşfetti. Bu ağacın altında küçük bir sandık vardı ve sandığın içinden hafif bir müzik sesi geliyordu...' },
      { name: 'Haberler', audio: '/audio/haberler.mp3', text: 'Bugün açıklanan son gelişmelere göre, yapay zeka teknolojileri günlük yaşamımızda giderek daha fazla yer almaya devam ediyor. Teknoloji şirketleri, özellikle ses tanıma ve ses sentezi alanında kaydettiği ilerlemelerle dikkat çekiyor. Uzmanlar, önümüzdeki beş yıl içinde yapay zeka destekli ses teknolojilerinin eğitim, sağlık ve eğlence sektörlerinde devrim yaratacağını belirtiyor. Bu gelişmeler, özellikle görme engelli vatandaşlarımız için yeni olanaklar sunacak...' },
      { name: 'Podcast', audio: '/audio/podcast.mp3', text: 'Merhaba dinleyiciler! Bugünkü bölümümüzde ses teknolojilerinin geleceğini konuşacağız. Konuğumuz, alanında on beş yıllık deneyime sahip Dr. Mehmet Yılmaz. Kendisiyle birlikte yapay zeka destekli ses sentezi teknolojilerinin nasıl çalıştığını, hangi alanlarda kullanıldığını ve gelecekte neler bekleyebileceğimizi detaylı olarak inceleyeceğiz. Ayrıca, bu teknolojilerin yaratıcı endüstrilere etkilerini ve etik boyutlarını da ele alacağız...' },
      { name: 'Eğitici', audio: '/audio/egitici.mp3', text: 'Bu derste, yapay zeka destekli ses üretiminin temel prensiplerini öğreneceğiz. İlk olarak, ses dalgalarının dijital ortamda nasıl temsil edildiğini anlamakla başlayacağız. Ardından, sinir ağlarının ses verilerini nasıl işlediğini ve öğrenme sürecinin nasıl gerçekleştiğini detaylı olarak inceleyeceğiz. Ders boyunca, spektogram analizi, mel-frequency cepstral coefficients ve attention mekanizmaları gibi temel kavramları pratik örneklerle pekiştireceğiz. Son olarak, günümüzde kullanılan popüler modelleri ve bunların avantajlarını karşılaştıracağız...' },
      { name: 'Reklam', audio: '/audio/reklam.mp3', text: 'Yeni ürünümüzle tanışın! Hayatınızı kolaylaştıracak bu muhteşem çözüm, artık sadece bir tıkla elinizde. Binlerce kullanıcının tercih ettiği, ödüllü platformumuz sayesinde profesyonel ses içerikleri üretmek hiç bu kadar kolay olmamıştı. Üstelik ilk üç ay boyunca yüzde elli indirimli! Sınırsız ses üretimi, yüzden fazla farklı ses seçeneği ve yirmi dört saat kesintisiz teknik destek. Hemen kaydolun ve farkı yaşayın. Çünkü başarı, doğru araçlarla başlar!' },
      { name: 'Belgesel', audio: '/audio/belgesel.mp3', text: 'Doğanın derinliklerinde, binlerce yıllık sırları barındıran eski ormanlar, gezegenimizdeki en karmaşık ekosistemleri oluşturur. Bu ormanların gövdesinde, yüzlerce farklı türden ağaç, binlerce böcek, kuş ve memeli hayvan bir arada yaşar. Yapılan son araştırmalar, bu ormanların sadece oksijen üretmekle kalmadığını, aynı zamanda iklim değişikliğine karşı en güçlü savunmamız olduğunu gösteriyor. Bilim insanları, her geçen gün bu ekosistemlerde yeni türler keşfederken, ne yazık ki deforestayon tehdidi de giderek artmaktadır...' },
      { name: 'Çizgi Film', audio: '/audio/cizgifilm.mp3', text: 'Selam çocuklar! Bugün çok eğlenceli bir maceraya çıkıyoruz! Minik tavşan Pamuk ile dostları, sihirli ormanda kaybolmuş renkleri bulmaya çalışacaklar. Kötü büyücü Grizelda, tüm renkleri çalıp karanlık kalesinde saklamış. Ama merak etmeyin, akıllı tilki Zeki, cesur ayı Güçlü ve neşeli sincap Çıtır da yardımcı olacak! Hep birlikte büyülü haritayı takip edip, zorlu engelleri aşarak renkleri geri alacağız. Hazır mısınız? O zaman macera başlasın!' }
    ]
  },
  'DEŞIFRE': {
    title: 'Sesi Metne Dönüştürün',
    description: 'Ses dosyasını seçin ve otomatik çıkarılan metni görün',
    text: 'Mayoz bölünme bir hücrenin kromozom sayısını yarıya indirerek 4 yeni hücre oluşturmasıdır. Bu bölünme sadece üreme hücrelerinde görülür. Oluşan hücrelerin her biri genetik olarak farklıdır ve kromozom sayısı ana hücrenin yarısı kadardır. Mayozda 2 aşamalı bir bölünme süreci vardır. Mayoz aynı mayoz 2 mayosi de homolog kromozomlar ayrılır. Bu evrede krosingöver adı verilen gen değişi tokuşu gerçekleşir. Bu her bireyim benzsersiz olmasını sağlar. Mayozada ise kardeş kromatikler ayrılır. Bu evre mitoz bölünmeye benzer ama burada hücreler zaten yarı sayıda kromozom taşır. Bölünmenin sonunda 4 farklı hücre elde edilir. Mayo\'un en önemli amacı genetik çeşitliliği artırmak ve türün kromozom sayısını sabit tutmaktır. İnsanlarda vücut hücrelirinde 46 kromozom bulunurken, mayoz ile oluşan sperm ve yumurta hücrelerinde bu sayı 23 e düşer. Döllenme gerçekleştiğinde bu 2 hücre birleşir ve kromozom sayısı yeniden 46 olur. Mayo sayesinde canlılar hem tür olarak korunur hem de her birey kendine özgü genetik özelliklerle dünyaya gelir.',
    audioFile: '/audio/belgesel.mp3',
    showTextarea: false,
    readonly: true,
    categories: [
      {
        name: 'TOPLANTI',
        text: 'Toplantı kayıtları için otomatik transkripsiyon örneği:\n\n"Bugünkü toplantımızda 2024 yılı hedeflerimizi ve projelerimizi değerlendireceğiz. İlk olarak pazarlama stratejimizi gözden geçirelim. Geçen ay lansmanını yaptığımız yeni ürün serimiz için müşteri geri bildirimlerini analiz ettik. Sonuçlar oldukça olumlu. Satış rakamlarımız hedeflediğimizin %15 üzerinde gerçekleşti..."',
        audio: '/audio/toplanti-demo.mp3'
      },
      {
        name: 'DERS',
        text: 'Mayoz bölünme bir hücrenin kromozom sayısını yarıya indirerek 4 yeni hücre oluşturmasıdır. Bu bölünme sadece üreme hücrelerinde görülür. Oluşan hücrelerin her biri genetik olarak farklıdır ve kromozom sayısı ana hücrenin yarısı kadardır. Mayozda 2 aşamalı bir bölünme süreci vardır...',
        audio: '/audio/ders.mp3'
      },
      {
        name: 'RÖPORTAJ',
        text: 'Röportaj transkripsiyon örneği:\n\n"- Bugün bizimle olan sanatçımıza teşekkür ederiz. İlk olarak, müzik kariyerinize nasıl başladığınızı anlatabilir misiniz?\n- Tabii ki. Müziğe çok küçük yaşta, sekiz yaşımda piyano dersleriyle başladım. Annem müzik öğretmeniydi ve evimizde hep müzik vardı. Zamanla kendi bestelerimi yapmaya başladım..."',
        audio: '/audio/roportaj-demo.mp3'
      },
      {
        name: 'BELGESEL',
        text: 'Doğanın derinliklerinde, binlerce yıllık sırları barındıran eski ormanlar, gezegenimizdeki en karmaşık ekosistemleri oluşturur. Bu ormanların gövdesinde, yüzlerce farklı türden ağaç, binlerce böcek, kuş ve memeli hayvan bir arada yaşar. Yapılan son araştırmalar, bu ormanların sadece oksijen üretmekle kalmadığını, aynı zamanda iklim değişikliğine karşı en güçlü savunmamız olduğunu gösteriyor...',
        audio: '/audio/belgesel.mp3'
      },
      {
        name: 'PODCAST',
        text: 'Merhaba dinleyiciler! Bugünkü bölümümüzde ses teknolojilerinin geleceğini konuşacağız. Konuğumuz, alanında on beş yıllık deneyime sahip Dr. Mehmet Yılmaz. Kendisiyle birlikte yapay zeka destekli ses sentezi teknolojilerinin nasıl çalıştığını, hangi alanlarda kullanıldığını ve gelecekte neler bekleyebileceğimizi detaylı olarak inceleyeceğiz...',
        audio: '/audio/podcast.mp3'
      },
      {
        name: 'SESLİ NOT',
        text: 'Sesli not transkripsiyon örneği:\n\n"Bugün market listesi: süt, ekmek, domates, peynir, zeytin. Yarın saat 14:00\'da diş hekimi randevusu var, unutma! Akşam annemi aramayı unutma. Proje sunumu için PowerPoint hazırlamayı bitir. Kitaplık için ölçü al, perşembe günü IKEA\'ya git."',
        audio: '/audio/sesli-not-demo.mp3'
      }
    ]
  },
  'SES KLONLAMA': {
    title: 'Ses Klonlama Demonstrasyonu',
    description: 'Kaynak sesi dinleyin, ardından klonlanmış versiyonu karşılaştırın',
    text: 'Ses Klonlama',
    audioFile: '/audio/demo-clone.mp3',
    sourceAudio: '/audio/demo-source.mp3',
    showTextarea: false,
    readonly: true,
    categories: []
  }
};

// User Data Interface
interface UserData {
  id: string;
  name: string;
  email: string;
  credits: number;
  plan: string;
  characterLimit: number;
  usedCharacters: number;
  totalGenerations: number;
  subscriptionStatus?: {
    isActive: boolean;
    remainingDays: number;
    expiresAt: Date | null;
    plan: string;
  };
}

// User Dashboard Card Component
function UserDashboardCard() {
  const { data: session, status } = useSession();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const router = useRouter();

  // API'den kullanıcı verilerini çek
  const fetchUserData = async () => {
    try {
      setDataError(null);
      const response = await fetch('/api/user');
      if (response.ok) {
        const data = await response.json();
        setUserData(data.user);
      } else {
        setDataError('Kullanıcı verileri alınamadı');
      }
    } catch (error) {
      console.error('Kullanıcı verileri alınamadı:', error);
      setDataError('Veri yükleme hatası');
    } finally {
      setLoading(false);
    }
  };

  // Session kontrol ve veri çekme
  useEffect(() => {
    if (session?.user?.id) {
      fetchUserData();
    } else if (status !== 'loading') {
      setLoading(false);
    }
  }, [session, status]);

  // Manual refresh fonksiyonu
  const refreshUserData = async () => {
    setIsRefreshing(true);
    try {
      await fetchUserData();
    } catch (error) {
      console.error('Veri yenileme hatası:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Loading durumu
  if (status === 'loading' || loading) {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-200 animate-pulse rounded-full"></div>
          <div className="flex-1">
            <div className="h-6 bg-gray-200 animate-pulse rounded mb-2"></div>
            <div className="h-4 bg-gray-200 animate-pulse rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  // Session yoksa null döndür
  if (!session) {
    return null;
  }

  // Veri yoksa veya hata varsa fallback değerler kullan
  const userPlan = userData?.plan || session.user?.plan || 'free';
  const userCredits = userData?.credits || session.user?.credits || 0;
  const userName = userData?.name || session.user?.name || 'Değerli üyemiz';
  const characterLimit = userData?.characterLimit || session.user?.characterLimit || 0;
  const usedCharacters = userData?.usedCharacters || session.user?.usedCharacters || 0;

  // Plan bilgileri ve limitler (Prisma schema ile uyumlu)
  const planLimits = {
    kurumsal: { limit: 2000000, name: 'Kurumsal', color: 'from-purple-500 to-pink-500', icon: Crown, initialCredits: 2000000 },
    profesyonel: { limit: 250000, name: 'Profesyonel', color: 'from-blue-500 to-cyan-500', icon: Zap, initialCredits: 250000 },
    icerik: { limit: 100000, name: 'İçerik Üreticisi', color: 'from-green-500 to-teal-500', icon: TrendingUp, initialCredits: 100000 },
    baslangic: { limit: 30000, name: 'Başlangıç', color: 'from-orange-500 to-red-500', icon: CheckCircle, initialCredits: 30000 },
    free: { limit: 500, name: 'Ücretsiz', color: 'from-gray-500 to-slate-500', icon: AlertCircle, initialCredits: 500 }
  };

  const currentPlan = planLimits[userPlan as keyof typeof planLimits] || planLimits.free;
   
  // Kredi sistemini doğru şekilde hesapla: gerçek kredi bakiyesini kullan
  const totalLimit = characterLimit || currentPlan.limit;
   
  // Fallback mechanism: Eğer usedCharacters 0 ise ama credits azalmışsa, credits farkından hesapla
  let actualUsedCharacters = usedCharacters;
  if (usedCharacters === 0 && userCredits < currentPlan.initialCredits) {
    // Basit tahmini hesaplama: initial credits - current credits
    actualUsedCharacters = Math.max(0, currentPlan.initialCredits - userCredits);
  }
   
  const characterUsagePercentage = Math.min((actualUsedCharacters / totalLimit) * 100, 100);
  const remainingCharacters = Math.max(0, totalLimit - actualUsedCharacters);
   
  // Gerçek kredi bilgisi
  const actualCredits = userCredits; // Kullanıcının gerçek kredi bakiyesi
   
  const Icon = currentPlan.icon;

  const getUpgradeRecommendation = () => {
    if (userPlan === 'kurumsal') return null;
    if (userPlan === 'profesyonel') return { plan: 'kurumsal', price: '249₺/ay' };
    if (userPlan === 'icerik') return { plan: 'profesyonel', price: '149₺/ay' };
    if (userPlan === 'baslangic') return { plan: 'icerik', price: '119₺/ay' };
    return { plan: 'baslangic', price: '89₺/ay' };
  };

  const upgradeRec = getUpgradeRecommendation();

  // Veri yükleneme hatası durumu
  if (dataError && !userData) {
    return (
      <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
        <div className="flex items-center gap-3 mb-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <h3 className="font-semibold text-red-900">Veri Yükleme Hatası</h3>
        </div>
        <p className="text-red-700 text-sm mb-3">{dataError}</p>
        <button
          onClick={refreshUserData}
          disabled={isRefreshing}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
        >
          {isRefreshing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin inline-block mr-2" />
              Yeniden Yükleniyor...
            </>
          ) : (
            'Yeniden Dene'
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100">
      {/* Header with refresh button */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${currentPlan.color} flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              Merhaba {userName}! 👋
            </h3>
            <p className="text-sm text-gray-600">{currentPlan.name} Paketi</p>
            {userData?.subscriptionStatus?.isActive && userData.subscriptionStatus.remainingDays <= 7 && (
              <p className="text-xs text-orange-600 font-medium">
                {userData.subscriptionStatus.remainingDays} gün kaldı!
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {dataError && (
            <div title="Veri kısmen yüklenemedi">
              <AlertCircle className="w-4 h-4 text-orange-500" />
            </div>
          )}
          <button
            onClick={refreshUserData}
            disabled={isRefreshing}
            className="p-2 hover:bg-gray-100 rounded-full transition"
            title="Bilgileri Yenile"
          >
            <RefreshCw className={`w-4 h-4 text-gray-500 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Credits and Progress */}
      <div className="mb-4">
        
        <div className="mb-3">
          <div className="text-xs text-gray-600 mb-1">Karakter Kullanımı</div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500">Kullanılan / Limit</span>
            <span className="text-xs text-gray-600">
              {actualUsedCharacters.toLocaleString('tr-TR')} / {totalLimit.toLocaleString('tr-TR')}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full bg-gradient-to-r ${currentPlan.color} transition-all duration-300`}
              style={{ width: `${characterUsagePercentage}%` }}
            />
          </div>
          <div className="text-xs text-gray-500 mt-1">
            %{characterUsagePercentage.toFixed(1)} kullanıldı
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm justify-center"
        >
          <Mic className="w-4 h-4" />
          Panele Git
        </button>
        <button
          onClick={() => router.push('/dashboard/studio')}
          className="flex items-center gap-2 px-4 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition font-medium text-sm justify-center"
        >
          <Volume2 className="w-4 h-4" />
          Stüdyo
        </button>
      </div>

      {/* Upgrade Suggestion */}
      {upgradeRec && (remainingCharacters < totalLimit * 0.2) && (
        <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-lg">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-orange-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-orange-900 text-sm mb-1">
                Paket Yükseltme Önerisi
              </h4>
              <p className="text-orange-700 text-xs mb-3">
                Kredileriniz azalıyor. Daha büyük projeler için {planLimits[upgradeRec.plan as keyof typeof planLimits]?.name} paketini deneyin.
              </p>
              <button
                onClick={() => router.push('/pricing')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white text-xs font-medium rounded-lg hover:bg-orange-700 transition"
              >
                <Crown className="w-3 h-3" />
                {upgradeRec.price} - Yükselt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Voiser Style Demo Component
function VoiserStyleDemo() {
  const [activeTab, setActiveTab] = useState('SESLENDIRME');
  const [selectedVoice, setSelectedVoice] = useState(DEMO_VOICES[0]);
  const [customText, setCustomText] = useState(DEMO_CONTENT['SESLENDIRME'].text);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<'main' | 'source' | 'original' | 'clone' | null>(null);
  const [showMembershipPrompt, setShowMembershipPrompt] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('tr');
   
  // Voice Clone specific states
  const [selectedCelebrity, setSelectedCelebrity] = useState(VOICE_CLONE_CELEBRITIES[0]);
  const [cloneAudioType, setCloneAudioType] = useState<'original' | 'clone'>('original');
  const [currentlyPlayingCelebrity, setCurrentlyPlayingCelebrity] = useState<string | null>(null);
   
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sourceAudioRef = useRef<HTMLAudioElement | null>(null);
  const cloneAudioRef = useRef<HTMLAudioElement | null>(null);

  const tabs = [
    { id: 'SESLENDIRME', name: 'SESLENDIRME', icon: Volume2, active: true },
    { id: 'DEŞIFRE', name: 'DEŞIFRE', icon: FileText, active: true },
    { id: 'SES KLONLAMA', name: 'SES KLONLAMA', icon: Users, active: true },
    { id: 'AI VIDEO', name: 'AI VIDEO', icon: Video, active: false },
    { id: 'AI DUBLAJ', name: 'AI DUBLAJ', icon: Languages, active: false },
    { id: 'UYGULAMALAR', name: 'UYGULAMALAR', icon: Mic, active: false }
  ];

  // Helper function to stop all audios
  const stopAllAudio = () => {
    [audioRef, sourceAudioRef, cloneAudioRef].forEach(ref => {
      if (ref.current && !ref.current.paused) {
        ref.current.pause();
      }
    });
  };

  const playAudioWithPromise = async (audioEl: HTMLAudioElement) => {
    return new Promise((resolve, reject) => {
      const onCanPlay = () => {
        audioEl.removeEventListener('canplay', onCanPlay);
        audioEl.removeEventListener('error', onError);
        resolve(audioEl);
      };
      const onError = () => {
        audioEl.removeEventListener('canplay', onCanPlay);
        audioEl.removeEventListener('error', onError);
        reject(new Error('Audio loading failed'));
      };
      audioEl.addEventListener('canplay', onCanPlay);
      audioEl.addEventListener('error', onError);
      audioEl.load();
    });
  };

  // Tab değiştiğinde içeriği güncelle
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    // Stop all audio when switching tabs
    stopAllAudio();
    
    const content = DEMO_CONTENT[tabId as keyof typeof DEMO_CONTENT];
    if (content) {
      setCustomText(content.text);
      setShowMembershipPrompt(false);
      setIsPlaying(false);
      setCurrentAudio(null);
      setActiveCategory(null);
      setAudioError(null);
      setCurrentlyPlayingCelebrity(null);
      
      // SES KLONLAMA tab'ı için özel ayarlar
      if (tabId === 'SES KLONLAMA') {
        setCustomText(selectedCelebrity.demoText);
      }
    }
  };

  // Celebrity seçimi ve text güncelleme
  const handleCelebritySelect = (celebrity: typeof VOICE_CLONE_CELEBRITIES[0]) => {
    setSelectedCelebrity(celebrity);
    setCustomText(celebrity.demoText);
    setIsPlaying(false);
    setCurrentAudio(null);
    setCurrentlyPlayingCelebrity(null);
    setCloneAudioType('original');
  };

  // Voice Clone audio oynatma (Original)
  const handleOriginalPlay = async (celebrity: typeof VOICE_CLONE_CELEBRITIES[0]) => {
    try {
      setAudioError(null);
      setIsLoading(true);
      setCurrentlyPlayingCelebrity(celebrity.id);
      setCloneAudioType('original');

      stopAllAudio();

      if (sourceAudioRef.current) {
        sourceAudioRef.current.src = celebrity.originalAudio;
        await playAudioWithPromise(sourceAudioRef.current);
        await sourceAudioRef.current.play();
        setIsPlaying(true);
        setCurrentAudio('original');
      }
    } catch (error) {
      console.error('Original ses oynatma hatası:', error);
      setAudioError('Original ses dosyası yüklenemedi.');
      setCurrentlyPlayingCelebrity(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Voice Clone audio oynatma (Clone)
  const handleClonePlay = async (celebrity: typeof VOICE_CLONE_CELEBRITIES[0]) => {
    try {
      setAudioError(null);
      setIsLoading(true);
      setCurrentlyPlayingCelebrity(celebrity.id);
      setCloneAudioType('clone');

      stopAllAudio();

      if (cloneAudioRef.current) {
        cloneAudioRef.current.src = celebrity.cloneAudio;
        await playAudioWithPromise(cloneAudioRef.current);
        await cloneAudioRef.current.play();
        setIsPlaying(true);
        setCurrentAudio('clone');
      }
    } catch (error) {
      console.error('Clone ses oynatma hatası:', error);
      setAudioError('Clone ses dosyası yüklenemedi.');
      setCurrentlyPlayingCelebrity(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Kategori seçimi ve otomatik oynatma
  const handleCategorySelect = async (category: { name: string; audio: string; text: string }) => {
    try {
      setAudioError(null);
      setIsLoading(true);
      setCustomText(category.text);
      setActiveCategory(category.name);
      
      stopAllAudio();

      if (audioRef.current) {
        audioRef.current.src = category.audio;
        await playAudioWithPromise(audioRef.current);
        await audioRef.current.play();
        setIsPlaying(true);
        setCurrentAudio('main');
        setShowMembershipPrompt(true);
      }
    } catch (error) {
      console.error('Kategori ses oynatma hatası:', error);
      setAudioError('Ses dosyası yüklenemedi. Lütfen tekrar deneyin.');
      setActiveCategory(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Deşifre kategorisi seçimi fonksiyonu
  const handleTranscribeCategory = async (category: any) => {
    try {
      setAudioError(null);
      setIsLoading(true);
      setCustomText(category.text);
      setActiveCategory(category.name);
      
      stopAllAudio();

      if (audioRef.current) {
        audioRef.current.src = category.audio;
        await playAudioWithPromise(audioRef.current);
        await audioRef.current.play();
        setIsPlaying(true);
        setCurrentAudio('main');
      }
    } catch (error) {
      console.error('Deşifre kategori hatası:', error);
      setAudioError('Ses dosyası yüklenemedi. Lütfen tekrar deneyin.');
      setActiveCategory(null);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlay = () => {
    // If playing any audio, pause it
    if (isPlaying) {
        stopAllAudio();
        setIsPlaying(false);
        setCurrentAudio(null);
        setCurrentlyPlayingCelebrity(null);
        return;
    }
    
    // Resume logic for Voice Clone
    if (activeTab === 'SES KLONLAMA') {
         // Default to playing the original of the selected celebrity if nothing was playing
         if (selectedCelebrity) {
            handleOriginalPlay(selectedCelebrity);
         }
         return;
    }
    
    // Eğer hiçbiri çalmıyorsa, yeni oynatma başlat (Main audio)
    if (audioRef.current) {
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setCurrentAudio('main');
        })
        .catch(e => {
          console.error("Oynatma hatası:", e);
          setAudioError('Ses dosyası oynatılırken hata oluştu.');
        });
    }
  };

  return (
    <div className="bg-gray-50 rounded-3xl border border-gray-200">
      {/* Content */}
      <div className="p-8">
        {/* Feature Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                disabled={!tab.active}
                className={`flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : tab.active
                    ? 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Icon size={16} />
                {tab.name}
                {!tab.active && <span className="text-xs opacity-75">Yakında</span>}
              </button>
            );
          })}
        </div>

        {/* Main Demo Area */}
        <div className="bg-white rounded-2xl p-6 shadow-xl">
          {/* Kategori Butonları - SESLENDIRME için */}
          {activeTab === 'SESLENDIRME' && (
            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {DEMO_CONTENT.SESLENDIRME.categories.map((category, index) => (
                <button
                  key={category.name}
                  onClick={() => handleCategorySelect(category)}
                  disabled={isLoading}
                  className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-200 ${
                    activeCategory === category.name
                      ? 'bg-black text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {category.name}
                  {/* Loading Spinner */}
                  {isLoading && activeCategory === category.name && (
                    <Loader2 className="w-3 h-3 animate-spin ml-2 inline" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Kategori Butonları - DEŞIFRE için */}
          {activeTab === 'DEŞIFRE' && (
            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {DEMO_CONTENT.DEŞIFRE.categories.map((category, index) => (
                <button
                  key={category.name}
                  onClick={() => handleTranscribeCategory(category)}
                  disabled={isLoading}
                  className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-200 ${
                    activeCategory === category.name
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {category.name}
                  {/* Loading Spinner */}
                  {isLoading && activeCategory === category.name && (
                    <Loader2 className="w-3 h-3 animate-spin ml-2 inline" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Textarea - Different styles for each tab */}
          {activeTab === 'SESLENDIRME' && (
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Metninizi buraya yazın..."
              className="w-full h-48 p-4 border border-gray-200 rounded-xl text-gray-900 text-lg font-semibold leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-6"
              style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
            />
          )}

          {activeTab === 'DEŞIFRE' && (
            <div className="mb-6">
              {/* Audio Player - Sade Tasarım */}
              <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Volume2 className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Ses Dosyası</h4>
                      <p className="text-xs text-gray-500">
                        {activeCategory ? `${activeCategory} örneği` : 'Kategori seçin'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={togglePlay}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 text-sm"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    {isLoading ? 'Yükleniyor...' : isPlaying ? 'Duraklat' : 'Oynat'}
                  </button>
                </div>
              </div>

              {/* Transkripsiyon Sonucu */}
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-purple-600" />
                  <h4 className="font-semibold text-gray-900">Transkripsiyon Sonucu</h4>
                  <div className="ml-auto">
                    {isPlaying && (
                      <div className="flex items-center gap-2 text-sm text-purple-600">
                        <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse"></div>
                        <span>Çıkarılıyor...</span>
                      </div>
                    )}
                  </div>
                </div>
                <textarea
                  value={customText}
                  readOnly
                  placeholder="Ses çıkarıldıktan sonra metin burada görünecek..."
                  className="w-full h-48 p-4 border border-gray-200 rounded-xl text-gray-900 text-lg leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50"
                  style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
                />
              </div>
            </div>
          )}
           
          {/* Dynamic Content based on active tab */}
          {activeTab === 'SESLENDIRME' && (
            <>
              {/* Error Message */}
              {audioError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-700">{audioError}</span>
                  </div>
                </div>
              )}
            </>
          )}

          {/* SADELEŞTİRİLMİŞ SES KLONLAMA ALANI */}
          {activeTab === 'SES KLONLAMA' && (
            <div className="mt-6 mb-6">
              {/* Header */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">🎭 Ses Klonlama Teknolojisi</h3>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Orijinal ses kayıtları ile AI klonlanmış versiyonları karşılaştırın
                </p>
              </div>

              {/* Error Message */}
              {audioError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <span className="text-sm text-red-700">{audioError}</span>
                  </div>
                </div>
              )}

              {/* Simplified Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {VOICE_CLONE_CELEBRITIES.map((celebrity) => (
                  <div
                    key={celebrity.id}
                    className={`bg-white rounded-xl p-4 border transition-all duration-300 cursor-pointer ${
                      selectedCelebrity.id === celebrity.id
                        ? 'border-blue-500 shadow-md ring-1 ring-blue-500'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    }`}
                    onClick={() => handleCelebritySelect(celebrity)}
                  >
                    {/* Voice Info */}
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-gray-900">{celebrity.name}</h4>
                      <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-1 bg-gray-100 rounded text-gray-600">
                        {celebrity.category.replace(' Ses', '')}
                      </span>
                    </div>

                    {/* Demo Text Short Preview */}
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 italic line-clamp-2">
                        "{celebrity.demoText}"
                      </p>
                    </div>

                    {/* Compact Audio Controls */}
                    <div className="grid grid-cols-2 gap-2">
                      {/* Original Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOriginalPlay(celebrity);
                        }}
                        disabled={isLoading && currentlyPlayingCelebrity === celebrity.id}
                        className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                          isPlaying && currentAudio === 'original' && currentlyPlayingCelebrity === celebrity.id
                            ? 'bg-orange-600 text-white'
                            : 'bg-orange-50 text-orange-700 hover:bg-orange-100'
                        } ${isLoading && currentlyPlayingCelebrity === celebrity.id ? 'opacity-50' : ''}`}
                      >
                         {isPlaying && currentAudio === 'original' && currentlyPlayingCelebrity === celebrity.id ? (
                           <Pause size={14} />
                         ) : (
                           <Play size={14} />
                         )}
                         Orijinal
                      </button>

                      {/* Clone Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClonePlay(celebrity);
                        }}
                        disabled={isLoading && currentlyPlayingCelebrity === celebrity.id}
                        className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                          isPlaying && currentAudio === 'clone' && currentlyPlayingCelebrity === celebrity.id
                            ? 'bg-purple-600 text-white'
                            : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                        } ${isLoading && currentlyPlayingCelebrity === celebrity.id ? 'opacity-50' : ''}`}
                      >
                         {isPlaying && currentAudio === 'clone' && currentlyPlayingCelebrity === celebrity.id ? (
                           <Pause size={14} />
                         ) : (
                           <Play size={14} />
                         )}
                         Klon
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Info for Cloning */}
              <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl text-center">
                  <h4 className="font-semibold text-gray-900 mb-2">🚀 Ses Klonlama Teknolojisi</h4>
                  <p className="text-gray-600 text-sm mb-4">
                    Sadece birkaç dakikalık ses örneği ile kendi sesinizi klonlayabilir,
                    doğal ve etkileyici içerikler üretebilirsiniz.
                  </p>
                  <div className="flex items-center justify-center gap-4">
                    <Link href="/pricing" className="px-6 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition">
                      Ses Klonlama Paketi
                    </Link>
                    <Link href="/dashboard/cloning" className="px-6 py-2 text-purple-600 text-sm font-medium hover:text-purple-800 transition">
                      Hemen Dene
                    </Link>
                  </div>
              </div>
            </div>
          )}

          {/* Controls - SADECE SESLENDİRME TABINDA GÖSTER */}
          {activeTab === 'SESLENDIRME' && (
             <div className="flex items-center justify-between border-t border-gray-100 pt-6 mt-4">
            <div className="flex items-center gap-4">
              {/* Language Selection */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedLanguage('tr')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
                    selectedLanguage === 'tr'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <img src="/data/images/tr.svg" alt="Türkçe" className="w-4 h-4" />
                  <span className="text-sm font-medium">Türkçe</span>
                </button>
                 
                <button
                  onClick={() => setSelectedLanguage('en')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
                    selectedLanguage === 'en'
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <img src="/data/images/en.svg" alt="English" className="w-4 h-4" />
                  <span className="text-sm font-medium">English</span>
                </button>
              </div>
            </div>

            {/* Play Button + Download */}
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                disabled={isLoading}
                className={`flex items-center gap-3 px-8 py-3 bg-blue-600 text-white rounded-lg font-medium text-base hover:bg-blue-700 transition shadow-lg ${
                  isLoading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Yükleniyor...</span>
                  </>
                ) : isPlaying && currentAudio === 'main' ? (
                  <>
                    <Pause size={20} />
                    <span>Duraklat</span>
                  </>
                ) : (
                  <>
                    <Play size={20} />
                    <span>OYNAT</span>
                  </>
                )}
              </button>
            </div>
          </div>
          )}

          {/* Membership Prompt */}
          {showMembershipPrompt && activeTab === 'SESLENDIRME' && (
            <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">✨</span>
                <h4 className="font-semibold text-gray-900">
                  Daha Fazlası İçin Üye Olun!
                </h4>
              </div>
              <p className="text-gray-600 text-sm mb-3">
                Sınırsız ses üretimi, ses klonlama ve tüm premium özellikler için hemen kayıt olun.
              </p>
              <div className="flex items-center gap-3">
                <Link href="/register" className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition">
                  Ücretsiz Dene
                </Link>
                <Link href="/pricing" className="px-4 py-2 text-purple-600 text-sm font-medium hover:text-purple-800 transition">
                  Paketleri Gör
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden Audio Elements */}
      <audio
        ref={audioRef}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentAudio(null);
          setActiveCategory(null);
        }}
        onPlay={() => {
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
        onError={() => {
          setAudioError('Ses dosyası oynatılırken hata oluştu.');
          setIsPlaying(false);
          setCurrentAudio(null);
          setActiveCategory(null);
          setIsLoading(false);
        }}
        onLoadStart={() => {
          setAudioError(null);
        }}
      />
       
      <audio
        ref={sourceAudioRef}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentAudio(null);
          setCurrentlyPlayingCelebrity(null);
        }}
        onPlay={() => {
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
        onError={() => {
          setAudioError('Original ses dosyası oynatılırken hata oluştu.');
          setIsPlaying(false);
          setCurrentAudio(null);
          setCurrentlyPlayingCelebrity(null);
          setIsLoading(false);
        }}
        onLoadStart={() => {
          setAudioError(null);
        }}
      />
       
      <audio
        ref={cloneAudioRef}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentAudio(null);
          setCurrentlyPlayingCelebrity(null);
        }}
        onPlay={() => {
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
        onError={() => {
          setAudioError('Clone ses dosyası oynatılırken hata oluştu.');
          setIsPlaying(false);
          setCurrentAudio(null);
          setCurrentlyPlayingCelebrity(null);
          setIsLoading(false);
        }}
        onLoadStart={() => {
          setAudioError(null);
        }}
      />
    </div>
  );
}

const Hero = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleGetStarted = () => {
    if (session) {
      router.push('/dashboard');
    } else {
      router.push('/register');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <Navbar />

      {/* Hero Content */}
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Section */}
        <div className="text-center py-16">
          {/* Main Title */}
          <div className="max-w-6xl mx-auto mb-8">
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
              Sesin Dijital İmzası{' '}
              <span className="text-transparent bg-gradient-to-r from-sky-400 to-gray-900 bg-clip-text">
                YANKI
              </span>{' '}
              ✨
            </h1>
          </div>
           
          <p className="text-lg text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
           Yapay zeka artık sesini tanıyor, anlıyor ve taklit ediyor. İster konuş, ister konuştur. Yankı ile dijital dünyada izini bırak.
          </p>

          {/* User Dashboard Card or CTA */}
          {session ? (
            <div className="max-w-lg mx-auto mb-8">
              <UserDashboardCard />
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <button
                onClick={handleGetStarted}
                className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition shadow-lg"
              >
                Ücretsiz Denemeye Başla
                <ArrowRight size={18} />
              </button>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3 text-gray-700 font-medium border-2 border-gray-300 rounded-lg hover:border-gray-400 transition"
              >
                Paketleri İncele
              </Link>
            </div>
          )}
        </div>

        {/* Demo Section */}
        <div className="pb-16">
          <VoiserStyleDemo />
        </div>

        {/* Key Features - Demo sonrası */}
        <div className="pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Volume2 className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-3 text-lg">Doğal Sesler</h3>
              <p className="text-gray-600">20+ dilde profesyonel kalitede ses üretimi</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-3 text-lg">Ses Klonlama</h3>
              <p className="text-gray-600">Kendi sesinizi klonlayın ve özelleştirin</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-3 text-lg">Hızlı & Kolay</h3>
              <p className="text-gray-600">Saniyeler içinde profesyonel sonuçlar</p>
            </div>
          </div>
        </div>

        {/* Bottom CTA Section */}
        {!session && (
          <div className="text-center pb-16">
            <button
              onClick={handleGetStarted}
              className="px-8 py-4 bg-blue-600 text-white font-semibold text-lg rounded-xl hover:bg-blue-700 transition shadow-lg"
            >
              Ücretsiz Denemeye Başla!
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Hero;