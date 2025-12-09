'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

// 1. Tüm mantığı bu alt bileşene taşıdık
function VerifyEmailContent() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'already_verified'>('loading');
  const [message, setMessage] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [userEmail, setUserEmail] = useState('');

  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Doğrulama tokeni bulunamadı. Lütfen email kutunuzdaki linke tekrar tıklayın.');
      return;
    }

    verifyEmail(token);
  }, [token]);

  // Cooldown timer effect
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const verifyEmail = async (verificationToken: string) => {
    try {
      const response = await fetch(`/api/auth/verify-email?token=${verificationToken}`, {
        method: 'GET',
      });

      const data = await response.json();

      if (response.ok) {
        if (data.alreadyVerified) {
          setStatus('already_verified');
          setMessage(data.message);
        } else {
          setStatus('success');
          setMessage(data.message);
          
          // 3 saniye sonra login sayfasına yönlendir
          setTimeout(() => {
            router.push('/login?verified=true');
          }, 3000);
        }
      } else {
        setStatus('error');
        setMessage(data.error || 'Doğrulama sırasında bir hata oluştu.');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Bağlantı hatası. Lütfen internet bağlantınızı kontrol edin.');
    }
  };

  const handleResendVerification = async () => {
    if (!userEmail.trim()) {
      alert('Lütfen email adresinizi girin.');
      return;
    }

    setResendLoading(true);

    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: userEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Yeni doğrulama kodu gönderildi! Email kutunuzu kontrol edin.');
        setResendCooldown(300); // 5 dakika cooldown
      } else {
        if (response.status === 429) {
          alert('Çok sık doğrulama kodu istiyorsunuz. Lütfen 5 dakika bekleyin.');
          setResendCooldown(300);
        } else {
          alert(data.error || 'Doğrulama kodu gönderilemedi.');
        }
      }
    } catch (error) {
      alert('Bağlantı hatası. Lütfen tekrar deneyin.');
    } finally {
      setResendLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"></div>
        );
      case 'success':
        return (
          <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        );
      case 'already_verified':
        return (
          <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
      case 'error':
        return (
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        );
      default:
        return null;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'already_verified': return 'text-blue-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link href="/" className="flex items-center space-x-2">
            <Image
              src="/data/images/logo.png"
              alt="Yankı AI"
              width={48}
              height={48}
              className="rounded-lg"
            />
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Yankı AI
            </span>
          </Link>
        </div>

        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-gray-200">
          <div className="text-center">
            {getStatusIcon()}

            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Email Doğrulama
            </h2>

            <p className={`text-sm mb-6 ${getStatusColor()}`}>
              {status === 'loading' ? 'Email adresiniz doğrulanıyor...' : message}
            </p>

            {status === 'success' && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700">
                  🎉 Hesabınız başarıyla aktif edildi! 3 saniye sonra giriş sayfasına yönlendirileceksiniz.
                </p>
              </div>
            )}

            {status === 'already_verified' && (
              <div className="mb-6">
                <Link href="/login">
                  <button className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                    Giriş Yap
                  </button>
                </Link>
              </div>
            )}

            {status === 'error' && (
              <div className="space-y-4">
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700 mb-2">
                    ⚠️ <strong>Doğrulama Başarısız</strong>
                  </p>
                  <p className="text-xs text-red-600">
                    Link süresi dolmuş olabilir veya zaten kullanılmış olabilir.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    Yeni doğrulama kodu al:
                  </h3>
                  <div className="space-y-3">
                    <input
                      type="email"
                      placeholder="Email adresinizi girin"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                      disabled={resendLoading || resendCooldown > 0}
                    />
                    <button
                      onClick={handleResendVerification}
                      disabled={resendLoading || resendCooldown > 0 || !userEmail.trim()}
                      className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                    >
                      {resendLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Gönderiliyor...
                        </>
                      ) : resendCooldown > 0 ? (
                        `${Math.floor(resendCooldown / 60)}:${(resendCooldown % 60).toString().padStart(2, '0')} sonra tekrar dene`
                      ) : (
                        'Yeni Kod Gönder'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Links */}
            <div className="mt-8 text-center space-y-2">
              <Link href="/login" className="text-sm text-blue-600 hover:text-blue-500 block">
                ← Giriş Sayfasına Dön
              </Link>
              <Link href="/register" className="text-sm text-gray-500 hover:text-gray-400 block">
                Yeni Hesap Oluştur
              </Link>
            </div>

            {/* Spam Folder Warning */}
            <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-xs text-yellow-800">
                💡 <strong>İpucu:</strong> Doğrulama emaili gelmiyorsa spam/önemsiz kutusunu kontrol etmeyi unutmayın.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. Ana bileşen Suspense ile sarmalandı
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}