import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendWelcomeEmailOAuth } from '@/lib/email';
import crypto from 'crypto';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json({ 
        error: 'Doğrulama tokeni eksik' 
      }, { status: 400 });
    }

    // Token'ı veritabanında ara
    const verificationToken = await prisma.emailVerificationToken.findUnique({
      where: { token }
    });

    if (!verificationToken) {
      return NextResponse.json({ 
        error: 'Geçersiz veya süresi dolmuş doğrulama kodu' 
      }, { status: 400 });
    }

    // Token süresi kontrolü
    if (verificationToken.expires < new Date()) {
      // Süresi dolmuş token'ı sil
      await prisma.emailVerificationToken.delete({
        where: { token }
      });
      
      return NextResponse.json({ 
        error: 'Doğrulama kodunun süresi dolmuş. Lütfen yeni bir doğrulama kodu isteyin.' 
      }, { status: 400 });
    }

    // Token zaten kullanılmış mı?
    if (verificationToken.used) {
      return NextResponse.json({ 
        error: 'Bu doğrulama kodu zaten kullanılmış' 
      }, { status: 400 });
    }

    // Kullanıcıyı bul
    const user = await prisma.user.findUnique({
      where: { email: verificationToken.email }
    });

    if (!user) {
      return NextResponse.json({ 
        error: 'Kullanıcı bulunamadı' 
      }, { status: 404 });
    }

    // Kullanıcı zaten doğrulanmış mı?
    if (user.emailVerified) {
      // Token'ı kullanılmış olarak işaretle
      await prisma.emailVerificationToken.update({
        where: { token },
        data: { used: true }
      });

      return NextResponse.json({ 
        message: 'Email adresiniz zaten doğrulanmış',
        alreadyVerified: true 
      });
    }

    // Transaction içinde güncelleme yap
    await prisma.$transaction(async (tx) => {
      // Kullanıcının emailVerified alanını güncelle
      await tx.user.update({
        where: { email: verificationToken.email },
        data: { 
          emailVerified: new Date()
        }
      });

      // Token'ı kullanılmış olarak işaretle
      await tx.emailVerificationToken.update({
        where: { token },
        data: { used: true }
      });
    });

    // Hoş geldin emaili gönder (OAuth olmayan kullanıcılar için)
    try {
      await sendWelcomeEmailOAuth(user.email, user.name || 'Kullanıcı');
    } catch (emailError) {
      console.error('Welcome email sending error:', emailError);
      // Email gönderme hatası kritik değil, işleme devam et
    }

    return NextResponse.json({
      success: true,
      message: 'Email adresiniz başarıyla doğrulandı! Artık hesabınızı kullanabilirsiniz.',
      verified: true
    });

  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json({
      error: 'Doğrulama sırasında bir hata oluştu. Lütfen tekrar deneyin.'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ 
        error: 'Email adresi gerekli' 
      }, { status: 400 });
    }

    // Kullanıcı var mı kontrol et
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json({ 
        error: 'Bu email adresiyle kayıtlı bir hesap bulunamadı' 
      }, { status: 404 });
    }

    // Zaten doğrulanmış mı?
    if (user.emailVerified) {
      return NextResponse.json({ 
        error: 'Email adresiniz zaten doğrulanmış' 
      }, { status: 400 });
    }

    // Rate limiting - Son 5 dakikada token isteği var mı?
    const recentToken = await prisma.emailVerificationToken.findFirst({
      where: {
        email,
        createdAt: {
          gte: new Date(Date.now() - 5 * 60 * 1000) // 5 dakika önce
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (recentToken) {
      return NextResponse.json({ 
        error: 'Çok sık doğrulama kodu istiyorsunuz. 5 dakika sonra tekrar deneyin.' 
      }, { status: 429 });
    }

    // Eski tokenları sil
    await prisma.emailVerificationToken.deleteMany({
      where: { email }
    });

    // Yeni token oluştur
    const token = crypto.randomUUID();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 saat

    await prisma.emailVerificationToken.create({
      data: {
        email,
        token,
        expires
      }
    });

    // Email gönder
    const { sendEmailVerification } = await import('@/lib/email');
    await sendEmailVerification(email, user.name || 'Kullanıcı', token);

    return NextResponse.json({
      success: true,
      message: 'Yeni doğrulama kodu email adresinize gönderildi. Spam kutusunu kontrol etmeyi unutmayın!'
    });

  } catch (error) {
    console.error('Resend verification error:', error);
    return NextResponse.json({
      error: 'Doğrulama kodu gönderilirken hata oluştu'
    }, { status: 500 });
  }
}
