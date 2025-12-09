"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession, signIn } from 'next-auth/react';
import { Mail, Lock, ArrowRight, User, Check, Zap, Star, ShieldCheck, FileText, Globe, Headphones, Mic } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [formData, setFormData] = useState({
    name: '',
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
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        if (data.requiresVerification) {
          // Email verification gerekli
          setSuccess(true);
          setUserEmail(formData.email);
        } else {
          // Email verification gerektirmeyen durumlar için eski mantık
          router.push('/login?message=Hesabınız başarıyla oluşturuldu. Lütfen giriş yapın.');
        }
      } else {
        setError(data.error || 'Kayıt işlemi başarısız oldu');
      }
    } catch (err) {
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // DIŞ KAPLAYICI
    <div className="min-h-screen w-full bg-[#F8F9FC] flex items-center justify-center p-4 lg:p-6 font-sans relative overflow-hidden">
      
      {/* Arka Plan Deseni */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-60 z-0"></div>

      {/* --- ANA KART --- */}
      <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden relative z-10 grid lg:grid-cols-2">
         
         {/* SOL TARA: FORM ALANI */}
         <div className="p-8 lg:p-16 flex flex-col justify-center order-1 lg:order-1">
            
            {/* Logo */}
            <div className="flex items-center justify-center mb-8">
               <img
                  src="/data/images/logo.png"
                  alt="Logo"
                  className="w-40 h-40 object-contain"
               />
            </div>

            <div className="mb-8">
               <h1 className="text-3xl font-bold text-slate-900 mb-2">Hemen Başlayın</h1>
               <p className="text-slate-500">
                  30 saniyede ücretsiz hesabınızı oluşturun. Kredi kartı gerekmez.
               </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-4">
                {error}
              </div>
            )}

            {/* Success Message - Email Verification */}
            {success && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Check size={16} className="text-green-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-green-800 font-semibold mb-2">Hesabınız oluşturuldu!</h3>
                    <p className="text-green-700 text-sm mb-3">
                      <strong>{userEmail}</strong> adresine email doğrulama linki gönderildi.
                    </p>
                    <div className="bg-green-100 rounded-lg p-3 text-sm text-green-800">
                      <strong>⚠️ Önemli:</strong> Email gelmedi mi? Lütfen <strong>spam/önemsiz</strong> klasörünüzü kontrol edin.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Form - Sadece success olmadığında göster */}
            {!success && (
              <>
              <form onSubmit={handleSubmit} className="space-y-4">
               
               {/* Ad Soyad (Register'a Özel) */}
               <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Ad Soyad</label>
                  <div className="relative group">
                     <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition" />
                     <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3.5 pl-11 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition"
                        placeholder="Adınız ve Soyadınız"
                     />
                  </div>
               </div>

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
                  <label className="text-sm font-semibold text-slate-700">Şifre</label>
                  <div className="relative group">
                     <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition" />
                     <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required
                        minLength={6}
                        className="w-full px-4 py-3.5 pl-11 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition"
                        placeholder="En az 6 karakter"
                     />
                  </div>
               </div>

               {/* Sözleşme Checkbox */}
               <div className="flex items-start gap-3 pt-2">
                  <div className="relative flex items-center">
                     <input type="checkbox" required id="terms" className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-slate-300 transition-all checked:border-blue-600 checked:bg-blue-600 hover:border-blue-400" />
                     <Check size={12} className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100" />
                  </div>
                  <label htmlFor="terms" className="text-sm text-slate-500 cursor-pointer select-none">
                     <Link href="/terms-of-service" className="text-slate-900 font-semibold hover:underline">Hizmet Şartları</Link>'nı ve <Link href="/privacy-policy" className="text-slate-900 font-semibold hover:underline">Gizlilik Politikası</Link>'nı kabul ediyorum.
                  </label>
               </div>

               <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
               >
                  {isLoading ? 'Hesap Oluşturuluyor...' : 'Ücretsiz Kayıt Ol'}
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
            
            {/* Alt Link */}
            <p className="text-center mt-8 text-sm text-slate-500">
               Zaten hesabınız var mı? <Link href="/login" className="text-blue-600 font-bold hover:underline">Giriş Yap</Link>
            </p>
            
            </>
            )}

         </div>

         {/* SAĞ TARAF: MOTİVASYON KARTI (Light Theme) */}
         <div className="bg-slate-50 relative p-8 lg:p-16 flex flex-col justify-center order-2 lg:order-2 overflow-hidden min-h-[500px] lg:min-h-auto">
            
            {/* Dekoratif Gradientler */}
            <div className="absolute top-[-20%] right-[-20%] w-96 h-96 bg-blue-200 rounded-full blur-[80px] opacity-40"></div>
            <div className="absolute bottom-[-20%] left-[-20%] w-96 h-96 bg-indigo-200 rounded-full blur-[80px] opacity-40"></div>

            <div className="relative z-10">
               <h2 className="text-3xl font-bold text-slate-900 leading-tight mb-4">
                  <span className="text-blue-600">YANKI</span>'ya <br/> Hoş Geldiniz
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

         </div>

      </div>

      {/* Footer Copyright */}
      <div className="absolute bottom-4 text-xs text-slate-400">
         © 2024 Yankı AI. Tüm hakları saklıdır.
      </div>

    </div>
  );
}

// Yardımcı Bileşen: Liste Elemanı
function BenefitItem({ title, desc }: { title: string, desc: string }) {
   return (
      <div className="flex items-start gap-4">
         <div className="mt-1 w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 flex-shrink-0">
            <Zap size={16} fill="currentColor" className="opacity-80" />
         </div>
         <div>
            <h4 className="text-sm font-bold text-slate-900">{title}</h4>
            <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
         </div>
      </div>
   )
}