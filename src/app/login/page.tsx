"use client";

import React, { useState, useEffect, Suspense } from 'react'; // Suspense eklendi
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import { Mail, Lock, ArrowRight, CheckCircle2, Mic, Zap, Globe, FileText, Headphones } from 'lucide-react';

// --- İÇ BİLEŞEN (useSearchParams kullanan kısım) ---
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams(); // Hata veren kısım artık bu alt bileşende
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showEmailVerificationModal, setShowEmailVerificationModal] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // Session kontrolü - giriş yapmış kullanıcıları dashboard'a yönlendir
  useEffect(() => {
    if (status === 'authenticated' && session) {
      console.log('Kullanıcı zaten giriş yapmış, dashboard\'a yönlendiriliyor...');
      router.push('/dashboard');
    }
  }, [status, session, router]);

  // Check for success message from register
  useEffect(() => {
    const message = searchParams.get('message');
    if (message) {
      setSuccessMessage(message);
    }
  }, [searchParams]);

  // Session yüklenirken loading göster
  if (status === 'loading') {
    return (
      <div className="min-h-screen w-full bg-[#F8F9FC] flex items-center justify-center p-4 lg:p-6 font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Yükleniyor...</p>
          </div>
        </div>
      </div>
    );
  }

  // Session authenticated ise dashboard'a redirect edilecek, bu sayfa render edilmeyecek
  if (status === 'authenticated') {
    return null;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        // Email verification kontrolü için özel mesajlar
        if (result.error === 'EMAIL_NOT_VERIFIED') {
          setVerificationEmail(formData.email);
          setShowEmailVerificationModal(true);
          setError('');
        } else if (result.error === 'CredentialsSignin') {
          setError('Email veya şifre hatalı');
        } else {
          setError('Giriş yapılırken bir hata oluştu');
        }
      } else if (result?.ok) {
        // Login başarılı - dashboard'a yönlendir
        router.push('/dashboard');
      }
    } catch (err) {
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: verificationEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage('Doğrulama e-postası tekrar gönderildi. Lütfen gelen kutunuzu kontrol edin.');
        setShowEmailVerificationModal(false);
      } else {
        setError(data.error || 'E-posta gönderilirken hata oluştu');
        setShowEmailVerificationModal(false);
      }
    } catch (err) {
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
      setShowEmailVerificationModal(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // DIŞ KAPLAYICI: Tam ekran, ortalı, yumuşak gri arka plan
    <div className="min-h-screen w-full bg-[#F8F9FC] flex items-center justify-center p-4 lg:p-6 font-sans relative overflow-hidden">
      
      {/* Arka Plan Deseni (Noktalı) */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-60 z-0"></div>

      {/* --- ANA KART (CENTERED CARD) --- */}
      <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden relative z-10 grid lg:grid-cols-2">
          
          {/* SOL TARAF: FORM ALANI (Mobilde Üstte Görünsün Diye Order-1) */}
          <div className="p-8 lg:p-16 flex flex-col justify-center order-1 lg:order-1">
            
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10">
               <img
                  src="/data/images/logo.png"
                  alt="Yankı Logo"
                  className="w-10 h-10 object-contain"
               />
               <span className="font-bold text-xl text-slate-900 tracking-tight">Yankı</span>
            </div>

            <div className="mb-8">
               <h1 className="text-3xl font-bold text-slate-900 mb-2">Tekrar Hoş Geldiniz</h1>
               <p className="text-slate-500">
                  Lütfen hesabınıza giriş yapın veya <Link href="/register" className="text-blue-600 font-semibold hover:underline">ücretsiz kayıt olun.</Link>
               </p>
            </div>

            {/* Success Message */}
            {successMessage && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
                {successMessage}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
               
               <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">E-posta</label>
                  <div className="relative group">
                     <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition" />
                     <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3.5 pl-11 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition"
                        placeholder="ornek@sirket.com"
                     />
                  </div>
               </div>

               <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                     <label className="text-sm font-semibold text-slate-700">Şifre</label>
                     <Link href="/forgot-password" className="text-xs font-medium text-blue-600 hover:text-blue-700">Şifremi Unuttum?</Link>
                  </div>
                  <div className="relative group">
                     <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition" />
                     <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3.5 pl-11 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition"
                        placeholder="••••••••"
                     />
                  </div>
               </div>

               <button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full py-4 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
               >
                  {isLoading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                  {!isLoading && <ArrowRight size={18} />}
               </button>

            </form>

            <div className="relative my-8">
               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
               <div className="relative flex justify-center text-xs uppercase tracking-wide font-medium"><span className="px-2 bg-white text-slate-400">veya şununla devam et</span></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
               <button
                  onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
                  className="flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition text-sm font-semibold text-slate-700"
               >
                  <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                  Google
               </button>
               <button
                  disabled
                  className="flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 rounded-xl bg-gray-50 opacity-50 cursor-not-allowed transition text-sm font-semibold text-slate-500"
               >
                  <img src="https://www.svgrepo.com/show/448234/github.svg" className="w-5 h-5" alt="Github" />
                  GitHub
               </button>
            </div>

          </div>

          {/* SAĞ TARAF: GÖRSEL & DEMO (Mobilde Altta Görünsün Diye Order-2) */}
          <div className="bg-slate-50 relative p-8 lg:p-16 flex flex-col justify-between order-2 lg:order-2 overflow-hidden min-h-[500px] lg:min-h-auto">
            
            {/* Dekoratif Gradientler (Blurry Blobs) */}
            <div className="absolute top-[-20%] right-[-20%] w-96 h-96 bg-blue-200 rounded-full blur-[80px] opacity-40"></div>
            <div className="absolute bottom-[-20%] left-[-20%] w-96 h-96 bg-purple-200 rounded-full blur-[80px] opacity-40"></div>

            <div className="relative z-10">
               <h2 className="text-3xl font-bold text-slate-900 leading-tight mb-4">
                  <span className="text-blue-600">yankitr.com</span>'a <br/> Hoş Geldiniz
               </h2>
               <p className="text-slate-500 leading-relaxed mb-8">
                  Yapay zeka destekli ses teknolojilerimizle içeriklerinizi bir üst seviyeye taşıyın.
               </p>

               {/* ÖZELLİK KARTLARI */}
               <div className="grid grid-cols-2 gap-3 mb-8">
                  {/* Metin Seslendirme */}
                  <div className="bg-white rounded-xl p-4 shadow-[0_5px_20px_rgba(0,0,0,0.04)] border border-slate-100 hover:shadow-lg transition-all">
                     <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 mb-3">
                        <FileText size={16} />
                     </div>
                     <h3 className="text-sm font-bold text-slate-900 mb-1">Metin Seslendirme</h3>
                     <p className="text-xs text-slate-500">Metinleri doğal seslerle okutun</p>
                  </div>

                  {/* Ses Klonlama */}
                  <div className="bg-white rounded-xl p-4 shadow-[0_5px_20px_rgba(0,0,0,0.04)] border border-slate-100 hover:shadow-lg transition-all">
                     <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 mb-3">
                        <Mic size={16} />
                     </div>
                     <h3 className="text-sm font-bold text-slate-900 mb-1">Ses Klonlama</h3>
                     <p className="text-xs text-slate-500">Kendi sesinizi klonlayın</p>
                  </div>

                  {/* Çoklu Dil Desteği */}
                  <div className="bg-white rounded-xl p-4 shadow-[0_5px_20px_rgba(0,0,0,0.04)] border border-slate-100 hover:shadow-lg transition-all">
                     <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-green-600 mb-3">
                        <Globe size={16} />
                     </div>
                     <h3 className="text-sm font-bold text-slate-900 mb-1">Çoklu Dil</h3>
                     <p className="text-xs text-slate-500">30+ dilde seslendirme</p>
                  </div>

                  {/* Yüksek Kalite */}
                  <div className="bg-white rounded-xl p-4 shadow-[0_5px_20px_rgba(0,0,0,0.04)] border border-slate-100 hover:shadow-lg transition-all">
                     <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600 mb-3">
                        <Headphones size={16} />
                     </div>
                     <h3 className="text-sm font-bold text-slate-900 mb-1">HD Kalite</h3>
                     <p className="text-xs text-slate-500">Profesyonel ses kalitesi</p>
                  </div>

                  {/* Hızlı İşleme */}
                  <div className="bg-white rounded-xl p-4 shadow-[0_5px_20px_rgba(0,0,0,0.04)] border border-slate-100 hover:shadow-lg transition-all">
                     <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center text-yellow-600 mb-3">
                        <Zap size={16} />
                     </div>
                     <h3 className="text-sm font-bold text-slate-900 mb-1">Hızlı İşleme</h3>
                     <p className="text-xs text-slate-500">Anında ses üretimi</p>
                  </div>
               </div>

               {/* İstatistikler */}
               <div className="bg-white rounded-xl p-4 shadow-[0_5px_20px_rgba(0,0,0,0.04)] border border-slate-100">
                  <div className="grid grid-cols-3 gap-4">
                     <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">50K+</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kullanıcı</div>
                     </div>
                     <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">1M+</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ses Üretimi</div>
                     </div>
                     <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">4.9/5</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Memnuniyet</div>
                     </div>
                  </div>
               </div>

            </div>

            {/* Güvenlik Notu */}
            <div className="relative z-10 mt-8 flex items-center gap-2 text-xs text-slate-500 bg-white/50 w-max px-3 py-1.5 rounded-full border border-slate-100">
               <CheckCircle2 size={12} className="text-green-500" />
               <span>256-bit SSL ile güvenli bağlantı</span>
            </div>

          </div>

      </div>

      {/* Footer Copyright */}
      <div className="absolute bottom-4 text-xs text-slate-400">
          © 2024 Yankı AI. Tüm hakları saklıdır.
      </div>

      {/* Email Verification Modal */}
      {showEmailVerificationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              onClick={() => setShowEmailVerificationModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-orange-600" />
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-2">E-posta Doğrulaması Gerekli</h3>
              
              <p className="text-slate-600 mb-6">
                <strong>{verificationEmail}</strong> adresine gönderilen doğrulama linkine tıklamanız gerekiyor.
                E-postayı bulamıyor musunuz?
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={handleResendVerification}
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Gönderiliyor...' : 'Doğrulama E-postasını Tekrar Gönder'}
                </button>
                
                <button
                  onClick={() => setShowEmailVerificationModal(false)}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition"
                >
                  Kapat
                </button>
              </div>
              
              <div className="mt-4 text-xs text-slate-500">
                <p>💡 <strong>İpucu:</strong> E-postayı spam klasörünüzde kontrol etmeyi unutmayın!</p>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// --- ANA BİLEŞEN (Dışa aktarılan ve Suspense içeren) ---
export default function LoginPage() {
  return (
    // Fallback olarak basit bir loading ekranı (veya sadece boş bir div) koyuyoruz
    <Suspense fallback={
        <div className="min-h-screen w-full bg-[#F8F9FC] flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
    }>
      <LoginForm />
    </Suspense>
  );
}